import { AppError } from "@/application/errors/AppError"
import { Task, RecurrenceIntervalWeeks, TaskRoom } from "@/domain/entities/Task"
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository"
import { TaskRepository } from "@/domain/repositories/TaskRepository"

interface CreateTaskRequest {
  userId: string
  room: TaskRoom
  description: string
  scheduledDate: Date
  recurrenceIntervalWeeks: RecurrenceIntervalWeeks | null
}

export class CreateTaskUseCase {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly apartmentMemberRepository: ApartmentMemberRepository,
  ) {}

  async execute(request: CreateTaskRequest) {
    const { userId, room, description, scheduledDate, recurrenceIntervalWeeks } = request
    if (!userId) throw new AppError("User is required.", 401)
    if (!description.trim()) throw new AppError("Task description is required.", 400)
    const member = await this.apartmentMemberRepository.findByUserId(userId)
    if (!member) throw new AppError("User is not associated with an apartment.", 403)
    const task = new Task({
      id: crypto.randomUUID(), apartmentId: member.apartmentId,
      responsibleMemberId: member.id, room, description,
      recurrenceStartDate: scheduledDate,
      recurrenceIntervalWeeks, isActive: true,
      createdAt: new Date(), updatedAt: new Date(),
    })
    const occurrence = await this.taskRepository.create(task, scheduledDate)
    return { task, firstOccurrence: occurrence }
  }
}
