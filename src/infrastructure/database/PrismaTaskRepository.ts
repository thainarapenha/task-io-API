import { PrismaClient } from "@prisma/client"
import {
  RecurrenceIntervalWeeks,
  Task,
  TaskOccurrence,
  TaskOccurrencePersistedStatus,
  TaskRoom,
} from "@/domain/entities/Task"
import {
  PaginatedTaskOccurrences,
  TaskHistoryFilters,
  TaskRepository,
} from "@/domain/repositories/TaskRepository"
import { addWeeks } from "@/application/services/taskDates"

export class PrismaTaskRepository implements TaskRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(task: Task, firstScheduledDate: Date): Promise<TaskOccurrence> {
    const responsibleSnapshot = await this.getResponsibleSnapshot(task.responsibleMemberId)
    const created = await this.prisma.task.create({
      data: {
        id: task.id,
        apartmentId: task.apartmentId,
        responsibleMemberId: task.responsibleMemberId,
        room: task.room,
        description: task.description,
        recurrenceStartDate: firstScheduledDate,
        recurrenceIntervalWeeks: task.recurrenceIntervalWeeks,
        occurrences: {
          create: {
            scheduledDate: firstScheduledDate,
            apartmentId: task.apartmentId,
            taskDescription: task.description,
            taskRoom: task.room,
            responsibleMemberIdSnapshot: responsibleSnapshot.memberId,
            responsibleUserIdSnapshot: responsibleSnapshot.userId,
            responsibleNameSnapshot: responsibleSnapshot.name,
          },
        },
      },
      include: { occurrences: true },
    })
    return this.toOccurrence(created.occurrences[0])
  }

  async findById(id: string): Promise<Task | null> {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: { occurrences: { orderBy: { scheduledDate: "asc" } } },
    })
    return task ? this.toDomain(task) : null
  }

  async findByApartmentId(apartmentId: string): Promise<Task[]> {
    const tasks = await this.prisma.task.findMany({
      where: { apartmentId },
      include: { occurrences: { orderBy: { scheduledDate: "asc" } } },
      orderBy: { createdAt: "asc" },
    })
    return tasks.map((task) => this.toDomain(task))
  }

  async findByResponsibleMemberId(responsibleMemberId: string): Promise<Task[]> {
    const tasks = await this.prisma.task.findMany({
      where: { responsibleMemberId },
      include: { occurrences: { orderBy: { scheduledDate: "asc" } } },
    })
    return tasks.map((task) => this.toDomain(task))
  }

  async findCompletedOccurrencesByApartmentId(
    apartmentId: string,
    filters: TaskHistoryFilters,
  ): Promise<PaginatedTaskOccurrences> {
    const completedAt = filters.from || filters.to
      ? {
          ...(filters.from ? { gte: filters.from } : {}),
          ...(filters.to ? { lte: filters.to } : {}),
        }
      : undefined

    const where = {
      apartmentId,
      status: "completed",
      ...(completedAt ? { completedAt } : {}),
      ...(filters.responsibleMemberId
        ? { responsibleMemberIdSnapshot: filters.responsibleMemberId }
        : {}),
      ...(filters.room ? { taskRoom: filters.room } : {}),
      ...(filters.taskId ? { taskId: filters.taskId } : {}),
    }

    const [occurrences, total] = await this.prisma.$transaction([
      this.prisma.taskOccurrence.findMany({
        where,
        orderBy: [
          { completedAt: { sort: "desc", nulls: "last" } },
          { scheduledDate: "desc" },
        ],
        skip: (filters.page - 1) * filters.limit,
        take: filters.limit,
      }),
      this.prisma.taskOccurrence.count({ where }),
    ])

    return {
      items: occurrences.map((occurrence) => this.toOccurrence(occurrence)),
      total,
    }
  }

  async ensureOccurrences(apartmentId: string, today: Date, windowEnd: Date): Promise<void> {
    const tasks = await this.prisma.task.findMany({
      where: { apartmentId, recurrenceIntervalWeeks: { not: null } },
      include: {
        occurrences: { orderBy: { scheduledDate: "asc" } },
        responsibleMember: { include: { user: true } },
      },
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
          data: dates.map((scheduledDate) => ({
            taskId: task.id,
            scheduledDate,
            apartmentId: task.apartmentId,
            taskDescription: task.description,
            taskRoom: task.room,
            responsibleMemberIdSnapshot: task.responsibleMember?.id ?? null,
            responsibleUserIdSnapshot: task.responsibleMember?.user.id ?? null,
            responsibleNameSnapshot: task.responsibleMember?.user.name ?? null,
          })),
          skipDuplicates: true,
        })
      }
    }
  }

  async delete(taskId: string, apartmentId: string): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const task = await tx.task.findFirst({
        where: { id: taskId, apartmentId },
        select: { id: true },
      })

      if (!task) {
        return false
      }

      await tx.taskOccurrence.deleteMany({
        where: {
          taskId,
          status: "pending",
        },
      })

      await tx.task.delete({ where: { id: task.id } })

      return true
    })
  }

  async update(task: Task): Promise<Task> {
    const responsibleSnapshot = await this.getResponsibleSnapshot(task.responsibleMemberId)
    const updated = await this.prisma.$transaction(async (tx) => {
      const updatedTask = await tx.task.update({
        where: { id: task.id },
        data: {
          responsibleMemberId: task.responsibleMemberId,
          room: task.room,
          description: task.description,
          recurrenceIntervalWeeks: task.recurrenceIntervalWeeks,
        },
        include: { occurrences: { orderBy: { scheduledDate: "asc" } } },
      })

      await tx.taskOccurrence.updateMany({
        where: { taskId: task.id, status: "pending" },
        data: {
          apartmentId: task.apartmentId,
          taskDescription: task.description,
          taskRoom: task.room,
          responsibleMemberIdSnapshot: responsibleSnapshot.memberId,
          responsibleUserIdSnapshot: responsibleSnapshot.userId,
          responsibleNameSnapshot: responsibleSnapshot.name,
        },
      })

      return tx.task.findUniqueOrThrow({
        where: { id: updatedTask.id },
        include: { occurrences: { orderBy: { scheduledDate: "asc" } } },
      })
    })
    return this.toDomain(updated)
  }

  async updateOccurrence(apartmentId: string, id: string, status: "pending" | "completed"): Promise<boolean> {
    const result = await this.prisma.taskOccurrence.updateMany({
      where: { id, task: { apartmentId } },
      data: { status, completedAt: status === "completed" ? new Date() : null },
    })
    return result.count === 1
  }

  private toOccurrence(occurrence: {
    id: string
    taskId: string | null
    scheduledDate: Date
    status: string
    completedAt: Date | null
    createdAt: Date
    updatedAt: Date
    apartmentId: string
    taskDescription: string
    taskRoom: string
    responsibleMemberIdSnapshot: string | null
    responsibleUserIdSnapshot: string | null
    responsibleNameSnapshot: string | null
  }) {
    return new TaskOccurrence({
      id: occurrence.id,
      taskId: occurrence.taskId,
      scheduledDate: occurrence.scheduledDate,
      status: occurrence.status as TaskOccurrencePersistedStatus,
      completedAt: occurrence.completedAt,
      createdAt: occurrence.createdAt,
      updatedAt: occurrence.updatedAt,
      apartmentId: occurrence.apartmentId,
      taskDescription: occurrence.taskDescription,
      taskRoom: occurrence.taskRoom as TaskRoom,
      responsibleMemberIdSnapshot: occurrence.responsibleMemberIdSnapshot,
      responsibleUserIdSnapshot: occurrence.responsibleUserIdSnapshot,
      responsibleNameSnapshot: occurrence.responsibleNameSnapshot,
    })
  }

  private async getResponsibleSnapshot(responsibleMemberId: string | null) {
    if (!responsibleMemberId) {
      return { memberId: null, userId: null, name: null }
    }

    const responsibleMember = await this.prisma.apartmentMember.findUnique({
      where: { id: responsibleMemberId },
      include: { user: true },
    })

    return {
      memberId: responsibleMember?.id ?? null,
      userId: responsibleMember?.user.id ?? null,
      name: responsibleMember?.user.name ?? null,
    }
  }

  private toDomain(task: {
    id: string; apartmentId: string; responsibleMemberId: string | null
    room: string; description: string; recurrenceStartDate: Date; recurrenceIntervalWeeks: number | null
    createdAt: Date; updatedAt: Date
    occurrences: Array<{
      id: string; taskId: string | null; scheduledDate: Date; status: string
      completedAt: Date | null; createdAt: Date; updatedAt: Date
      apartmentId: string; taskDescription: string; taskRoom: string
      responsibleMemberIdSnapshot: string | null; responsibleUserIdSnapshot: string | null
      responsibleNameSnapshot: string | null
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
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
      occurrences: task.occurrences
        .filter((occurrence) => occurrence.status !== "cancelled")
        .map((occurrence) => this.toOccurrence(occurrence)),
    })
  }
}
