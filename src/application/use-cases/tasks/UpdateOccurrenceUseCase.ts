import { AppError } from "@/application/errors/AppError"
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository"
import { TaskRepository } from "@/domain/repositories/TaskRepository"

export class UpdateOccurrenceUseCase {
  constructor(private readonly taskRepository: TaskRepository, private readonly apartmentMemberRepository: ApartmentMemberRepository) {}

  async execute(request: { userId: string; occurrenceId: string; status: "pending" | "completed" }) {
    const member = await this.apartmentMemberRepository.findByUserId(request.userId)
    if (!member) throw new AppError("User is not associated with an apartment.", 403)
    const updated = await this.taskRepository.updateOccurrence(member.apartmentId, request.occurrenceId, request.status)
    if (!updated) {
      throw new AppError("Occurrence not found.", 404)
    }
  }
}
