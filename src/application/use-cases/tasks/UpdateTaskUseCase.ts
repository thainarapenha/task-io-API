import { AppError } from "@/application/errors/AppError"
import { generationWindow } from "@/application/services/taskDates"
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository"
import { Task, RecurrenceIntervalWeeks, TaskRoom } from "@/domain/entities/Task"
import { TaskRepository } from "@/domain/repositories/TaskRepository"

export class UpdateTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository, private readonly apartmentMemberRepository: ApartmentMemberRepository) {}
  async execute(request: { userId: string; taskId: string; room: TaskRoom; description: string; recurrenceIntervalWeeks: RecurrenceIntervalWeeks | null }) {
    const member = await this.apartmentMemberRepository.findByUserId(request.userId)
    if (!member) throw new AppError("User is not associated with an apartment.", 403)
    const task = await this.taskRepository.findById(request.taskId)
    if (!task) throw new AppError("Task not found.", 404)
    if (task.apartmentId !== member.apartmentId) throw new AppError("Task does not belong to the user's apartment.", 403)
    await this.taskRepository.update(new Task({
      id: task.id, apartmentId: task.apartmentId, responsibleMemberId: task.responsibleMemberId,
      room: request.room, description: request.description,
      recurrenceStartDate: task.recurrenceStartDate,
      recurrenceIntervalWeeks: request.recurrenceIntervalWeeks, isActive: task.isActive,
      createdAt: task.createdAt, updatedAt: new Date(), occurrences: task.occurrences,
    }))
    const { today, end } = generationWindow()
    await this.taskRepository.ensureOccurrences(member.apartmentId, today, end)
    return (await this.taskRepository.findById(task.id)) as Task
  }
}
