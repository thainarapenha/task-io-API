import { AppError } from "@/application/errors/AppError"
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository"
import { TaskHistoryFilters, TaskRepository } from "@/domain/repositories/TaskRepository"

export class ListTaskHistoryUseCase {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly apartmentMemberRepository: ApartmentMemberRepository,
  ) {}

  async execute(userId: string, filters: TaskHistoryFilters) {
    const member = await this.apartmentMemberRepository.findByUserId(userId)
    if (!member) throw new AppError("User is not associated with an apartment.", 403)

    const responsibleMemberId = filters.responsibleMemberId ?? member.id

    if (filters.responsibleMemberId) {
      const responsibleMember = await this.apartmentMemberRepository.findById(
        filters.responsibleMemberId,
      )

      if (!responsibleMember) {
        throw new AppError("Apartment member not found.", 404)
      }

      if (responsibleMember.apartmentId !== member.apartmentId) {
        throw new AppError(
          "Member does not belong to your apartment.",
          403,
        )
      }
    }

    const result = await this.taskRepository.findCompletedOccurrencesByApartmentId(
      member.apartmentId,
      { ...filters, responsibleMemberId },
    )

    return {
      ...result,
      page: filters.page,
      limit: filters.limit,
      totalPages: result.total === 0 ? 0 : Math.ceil(result.total / filters.limit),
    }
  }
}
