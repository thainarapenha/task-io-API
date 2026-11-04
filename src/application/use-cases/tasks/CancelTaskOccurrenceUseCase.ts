import { AppError } from "@/application/errors/AppError"
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository"
import { TaskRepository } from "@/domain/repositories/TaskRepository"

interface CancelTaskOccurrenceRequest {
  userId: string
  occurrenceId: string
}

export class CancelTaskOccurrenceUseCase {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly apartmentMemberRepository: ApartmentMemberRepository,
  ) {}

  async execute({
    userId,
    occurrenceId,
  }: CancelTaskOccurrenceRequest): Promise<void> {
    if (!userId) {
      throw new AppError("User is required.", 401)
    }

    if (!occurrenceId) {
      throw new AppError("Occurrence is required.", 400)
    }

    const member =
      await this.apartmentMemberRepository.findByUserId(userId)

    if (!member) {
      throw new AppError(
        "User is not associated with an apartment.",
        403,
      )
    }

    const cancelled = await this.taskRepository.cancelOccurrence(
      member.apartmentId,
      occurrenceId,
    )

    if (!cancelled) {
      throw new AppError("Task occurrence not found.", 404)
    }
  }
}