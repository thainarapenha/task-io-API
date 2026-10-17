
import { AppError } from "@/application/errors/AppError";
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository";

export class RemoveApartmentMemberUseCase {
  constructor(
    private readonly apartmentMemberRepository: ApartmentMemberRepository,
  ) {}

  async execute(userId: string, memberId: string): Promise<void> {
    const currentMember =
      await this.apartmentMemberRepository.findByUserId(userId);

    if (!currentMember) {
      throw new AppError(
        "User is not associated with an apartment.",
        403,
      );
    }

    if (currentMember.role !== "admin") {
      throw new AppError(
        "Only the apartment admin can remove members.",
        403,
      );
    }

    if (currentMember.id === memberId) {
      throw new AppError(
        "The admin cannot remove their own membership.",
        400,
      );
    }

    const memberToRemove =
      await this.apartmentMemberRepository.findById(memberId);

    if (!memberToRemove) {
      throw new AppError("Apartment member not found.", 404);
    }

    if (memberToRemove.apartmentId !== currentMember.apartmentId) {
      throw new AppError(
        "Member does not belong to your apartment.",
        403,
      );
    }

    if (memberToRemove.role === "admin") {
      throw new AppError(
        "The apartment admin cannot be removed.",
        400,
      );
    }

    await this.apartmentMemberRepository.deleteById(memberToRemove.id);
  }
}
