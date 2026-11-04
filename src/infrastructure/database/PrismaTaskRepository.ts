import { PrismaClient } from "@prisma/client"
import {
  RecurrenceIntervalWeeks,
  Task,
  TaskOccurrence,
  TaskOccurrencePersistedStatus,
  TaskRoom,
} from "@/domain/entities/Task"
import { TaskRepository } from "@/domain/repositories/TaskRepository"
import { addWeeks } from "@/application/services/taskDates"

export class PrismaTaskRepository implements TaskRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(task: Task, firstScheduledDate: Date): Promise<TaskOccurrence> {
    const created = await this.prisma.task.create({
      data: {
        id: task.id,
        apartmentId: task.apartmentId,
        responsibleMemberId: task.responsibleMemberId,
        room: task.room,
        description: task.description,
        recurrenceStartDate: firstScheduledDate,
        recurrenceIntervalWeeks: task.recurrenceIntervalWeeks,
        isActive: true,
        occurrences: { create: { scheduledDate: firstScheduledDate } },
      },
      include: { occurrences: true },
    })
    return this.toOccurrence(created.occurrences[0])
  }

  async findById(id: string): Promise<Task | null> {
    const task = await this.prisma.task.findUnique({
      where: { id, isActive: true },
      include: { occurrences: { orderBy: { scheduledDate: "asc" } } },
    })
    return task ? this.toDomain(task) : null
  }

  async findByApartmentId(apartmentId: string): Promise<Task[]> {
    const tasks = await this.prisma.task.findMany({
      where: { apartmentId, isActive: true },
      include: { occurrences: { orderBy: { scheduledDate: "asc" } } },
      orderBy: { createdAt: "asc" },
    })
    return tasks.map((task) => this.toDomain(task))
  }

  async findByResponsibleMemberId(responsibleMemberId: string): Promise<Task[]> {
    const tasks = await this.prisma.task.findMany({
      where: { responsibleMemberId, isActive: true },
      include: { occurrences: { orderBy: { scheduledDate: "asc" } } },
    })
    return tasks.map((task) => this.toDomain(task))
  }

  async ensureOccurrences(apartmentId: string, today: Date, windowEnd: Date): Promise<void> {
    const tasks = await this.prisma.task.findMany({
      where: { apartmentId, isActive: true, recurrenceIntervalWeeks: { not: null } },
      include: { occurrences: { orderBy: { scheduledDate: "asc" } } },
    })

    for (const task of tasks) {
      if (!task.recurrenceIntervalWeeks) continue
      const dates: Date[] = []
      let date = new Date(task.recurrenceStartDate)
      while (date <= windowEnd) {
        if (date >= today) dates.push(new Date(date))
        date = addWeeks(date, task.recurrenceIntervalWeeks)
      }
      if (dates.length > 0) {
        await this.prisma.taskOccurrence.createMany({
          data: dates.map((scheduledDate) => ({ taskId: task.id, scheduledDate })),
          skipDuplicates: true,
        })
      }
    }
  }

  async cancelOccurrence(apartmentId: string, occurrenceId: string): Promise<boolean> {
    const result = await this.prisma.taskOccurrence.updateMany({
      where: {
        id: occurrenceId,
        status: "pending",
        task: {
          apartmentId,
          isActive: true,
          recurrenceIntervalWeeks: {
            not: null,
          },
        },
      },
      data: {
        status: "cancelled",
      },
    })

    return result.count === 1
  }

  async endRecurrence(taskId: string, occurrenceId: string): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const occurrence = await tx.taskOccurrence.findFirst({
        where: {
          id: occurrenceId,
          taskId,
          status: "pending",
        },
      })

      if (!occurrence) {
        return false
      }

      const updated = await tx.task.updateMany({
        where: {
          id: taskId,
          isActive: true,
        },
        data: {
          isActive: false,
        },
      })

      if (updated.count !== 1) {
        return false
      }

      await tx.taskOccurrence.deleteMany({
        where: {
          taskId,
          scheduledDate: {
            gte: occurrence.scheduledDate,
          },
          status: "pending",
        },
      })

      return true
    })
  }

  async update(task: Task): Promise<Task> {
    const updated = await this.prisma.task.update({
      where: { id: task.id },
      data: {
        responsibleMemberId: task.responsibleMemberId,
        room: task.room,
        description: task.description,
        recurrenceIntervalWeeks: task.recurrenceIntervalWeeks,
      },
      include: { occurrences: { orderBy: { scheduledDate: "asc" } } },
    })
    return this.toDomain(updated)
  }

  async updateOccurrence(apartmentId: string, id: string, status: "pending" | "completed"): Promise<boolean> {
    const result = await this.prisma.taskOccurrence.updateMany({
      where: { id, task: { apartmentId, isActive: true } },
      data: { status, completedAt: status === "completed" ? new Date() : null },
    })
    return result.count === 1
  }

  async deactivate(id: string): Promise<void> {
    await this.prisma.task.update({ where: { id }, data: { isActive: false } })
  }

  private toOccurrence(occurrence: {
    id: string
    taskId: string
    scheduledDate: Date
    status: string
    completedAt: Date | null
    createdAt: Date
    updatedAt: Date
  }) {
    return new TaskOccurrence({
      id: occurrence.id,
      taskId: occurrence.taskId,
      scheduledDate: occurrence.scheduledDate,
      status: occurrence.status as TaskOccurrencePersistedStatus,
      completedAt: occurrence.completedAt,
      createdAt: occurrence.createdAt,
      updatedAt: occurrence.updatedAt,
    })
  }

  private toDomain(task: {
    id: string; apartmentId: string; responsibleMemberId: string | null
    room: string; description: string; recurrenceStartDate: Date; recurrenceIntervalWeeks: number | null
    isActive: boolean; createdAt: Date; updatedAt: Date
    occurrences: Array<{
      id: string; taskId: string; scheduledDate: Date; status: string
      completedAt: Date | null; createdAt: Date; updatedAt: Date
    }>
  }): Task {
    return new Task({
      id: task.id,
      apartmentId: task.apartmentId,
      responsibleMemberId: task.responsibleMemberId,
      room: task.room as TaskRoom,
      description: task.description,
      recurrenceStartDate: task.recurrenceStartDate,
      recurrenceIntervalWeeks: task.recurrenceIntervalWeeks as RecurrenceIntervalWeeks | null,
      isActive: task.isActive,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      occurrences: task.occurrences
        .filter((occurrence) => occurrence.status !== "cancelled")
        .map((occurrence) => this.toOccurrence(occurrence)),
    })
  }
}
