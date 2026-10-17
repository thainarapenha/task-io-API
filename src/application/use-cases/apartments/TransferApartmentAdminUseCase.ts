
import { AppError } from "@/application/errors/AppError";
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository";

interface TransferApartmentAdminRequest {
  userId: string;
  newAdminId: string;
}

export class TransferApartmentAdminUseCase {
  constructor(
    private readonly apartmentMemberRepository: ApartmentMemberRepository,
  ) {}

  async execute({
    userId,
    newAdminId,
  }: TransferApartmentAdminRequest): Promise<void> {
    const currentAdmin =
      await this.apartmentMemberRepository.findByUserId(userId);

    if (!currentAdmin) {
      throw new AppError(
        "User is not associated with an apartment.",
        403,
      );
    }

    if (currentAdmin.role !== "admin") {
      throw new AppError(
        "Only the apartment admin can transfer administration.",
        403,
      );
    }

    const newAdmin =
      await this.apartmentMemberRepository.findById(newAdminId);

    if (!newAdmin) {
      throw new AppError("New admin member not found.", 404);
    }

    if (newAdmin.apartmentId !== currentAdmin.apartmentId) {
      throw new AppError(
        "New admin must belong to the same apartment.",
        400,
      );
    }

    if (newAdmin.id === currentAdmin.id) {
      throw new AppError(
        "The current admin is already the apartment admin.",
        400,
      );
    }

    if (newAdmin.role === "admin") {
      throw new AppError(
        "The selected member is already an admin.",
        400,
      );
    }

    await this.apartmentMemberRepository.transferAdmin(
      currentAdmin.id,
      newAdmin.id,
    );
  }
}
