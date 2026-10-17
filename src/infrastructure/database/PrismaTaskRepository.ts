import { PrismaClient } from "@prisma/client";
import {
  Task,
  TaskRecurrence,
  TaskRoom,
  TaskStatus,
} from "@/domain/entities/Task";
import { TaskRepository } from "@/domain/repositories/TaskRepository";

export class PrismaTaskRepository implements TaskRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(task: Task): Promise<void> {
    await this.prisma.task.create({
      data: {
        id: task.id,
        apartmentId: task.apartmentId,
        responsibleMemberId: task.responsibleMemberId,
        createdByMemberId: task.createdByMemberId,
        room: task.room,
        description: task.description,
        startDate: task.startDate,
        endDate: task.endDate,
        recurrence: task.recurrence,
        status: task.status,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
      },
    });
  }

  async findById(id: string): Promise<Task | null> {
    const task = await this.prisma.task.findUnique({
      where: {id},
    });

    if (!task) {
      return null;
    }

    return this.toDomain(task);
  }


  async findByApartmentId(apartmentId: string, startDate?: Date, endDate?: Date): Promise<Task[]> {
    const tasks = await this.prisma.task.findMany({
      where: {
        apartmentId,
        ...(startDate && endDate
          ? {
              startDate: { lte: endDate },
              endDate: { gte: startDate },
            }
          : {}),
      },
      orderBy: {
        startDate: "asc",
      },
    });

    return tasks.map((task) => this.toDomain(task));
  }

  async findByResponsibleMemberId(responsibleMemberId: string): Promise<Task[]> {
    const tasks = await this.prisma.task.findMany({
      where: {responsibleMemberId},
    });

    return tasks.map((task) => this.toDomain(task));
  }

  async update(task: Task): Promise<Task> {
    const updatedTask = await this.prisma.task.update({
      where: {id: task.id},
      data: {
        responsibleMemberId: task.responsibleMemberId,
        room: task.room,
        description: task.description,
        startDate: task.startDate,
        endDate: task.endDate,
        recurrence: task.recurrence,
        status: task.status,
      },
    });

    return new Task({
      id: updatedTask.id,
      apartmentId: updatedTask.apartmentId,
      responsibleMemberId: updatedTask.responsibleMemberId,
      createdByMemberId: updatedTask.createdByMemberId,
      createdByName: updatedTask.createdByName,
      room: updatedTask.room as TaskRoom,
      description: updatedTask.description,
      startDate: updatedTask.startDate,
      endDate: updatedTask.endDate,
      recurrence: updatedTask.recurrence as TaskRecurrence,
      status: updatedTask.status as TaskStatus,
      createdAt: updatedTask.createdAt,
      updatedAt: updatedTask.updatedAt,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.task.delete({
      where: {id},
    });
  }

  private toDomain(task: {
    id: string;
    apartmentId: string;
    responsibleMemberId: string | null;
    createdByMemberId: string | null;
    createdByName: string | null;
    room: string;
    description: string;
    startDate: Date;
    endDate: Date;
    recurrence: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
  }): Task {
    return new Task({
      id: task.id,
      apartmentId: task.apartmentId,
      responsibleMemberId: task.responsibleMemberId,
      createdByMemberId: task.createdByMemberId,
      createdByName: task.createdByName,
      room: task.room as TaskRoom,
      description: task.description,
      startDate: task.startDate,
      endDate: task.endDate,
      recurrence: task.recurrence as TaskRecurrence,
      status: task.status as TaskStatus,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    });
  }
}