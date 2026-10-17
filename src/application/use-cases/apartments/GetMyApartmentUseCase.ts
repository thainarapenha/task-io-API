import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository";
import { ApartmentRepository } from "@/domain/repositories/ApartmentRepository";

interface GetMyApartmentRequest {
  userId: string;
}

export class GetMyApartmentUseCase {
  constructor(
    private readonly apartmentMemberRepository: ApartmentMemberRepository,
    private readonly apartmentRepository: ApartmentRepository,
  ) {}

  async execute({ userId }: GetMyApartmentRequest) {
    const member =
      await this.apartmentMemberRepository.findByUserId(userId);

    if (!member) {
      return { apartment: null };
    }

    const apartment = await this.apartmentRepository.findById(
      member.apartmentId,
    );

    if (!apartment) {
      throw new Error("Apartment associated with the user not found.");
    }

    return {
      apartment: {
        id: apartment.id,
        name: apartment.name,
        role: member.role,
      },
    };
  }
}