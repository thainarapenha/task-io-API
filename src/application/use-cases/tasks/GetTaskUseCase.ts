import { AppError } from "@/application/errors/AppError"
import { generationWindow } from "@/application/services/taskDates"
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository"
import { TaskRepository } from "@/domain/repositories/TaskRepository"

export class GetTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository, private readonly apartmentMemberRepository: ApartmentMemberRepository) {}
  async execute({ userId, taskId }: { userId: string; taskId: string }) {
    const member = await this.apartmentMemberRepository.findByUserId(userId)
    if (!member) throw new AppError("User is not associated with an apartment.", 403)
    const task = await this.taskRepository.findById(taskId)
    if (!task) throw new AppError("Task not found.", 404)
    if (task.apartmentId !== member.apartmentId) throw new AppError("Task does not belong to the user's apartment.", 403)
    const { today, end } = generationWindow()
    await this.taskRepository.ensureOccurrences(member.apartmentId, today, end)
    return (await this.taskRepository.findById(taskId)) ?? task
  }
}
