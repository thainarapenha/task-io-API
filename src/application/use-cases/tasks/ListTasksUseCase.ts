import { AppError } from "@/application/errors/AppError"
import { generationWindow } from "@/application/services/taskDates"
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository"
import { TaskRepository } from "@/domain/repositories/TaskRepository"

export class ListTasksUseCase {
  constructor(private readonly taskRepository: TaskRepository, private readonly apartmentMemberRepository: ApartmentMemberRepository) {}
  async execute(userId: string) {
    const member = await this.apartmentMemberRepository.findByUserId(userId)
    if (!member) throw new AppError("User is not associated with an apartment.", 403)
    const { today, end } = generationWindow()
    await this.taskRepository.ensureOccurrences(member.apartmentId, today, end)
    return this.taskRepository.findByResponsibleMemberId(
      member.id,
      member.apartmentId,
    )
  }
}
