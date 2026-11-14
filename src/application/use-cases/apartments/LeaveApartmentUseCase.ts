import { AppError } from "@/application/errors/AppError"
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository"

export class LeaveApartmentUseCase {
  constructor(
    private readonly apartmentMemberRepository: ApartmentMemberRepository,
  ) {}

  async execute(userId: string): Promise<void> {
    const currentMember =
      await this.apartmentMemberRepository.findByUserId(userId)

    if (!currentMember) {
      throw new AppError(
        "User is not associated with an apartment.",
        403,
      )
    }

    if (currentMember.role === "admin") {
      const members = await this.apartmentMemberRepository.findByApartmentId(
        currentMember.apartmentId,
      )

      if (members.length === 1) {
        throw new AppError(
          "The apartment admin cannot leave as the only member.",
          409,
        )
      }

      throw new AppError(
        "The apartment admin must transfer administration before leaving.",
        409,
      )
    }

    await this.apartmentMemberRepository.deleteById(currentMember.id)
  }
}
