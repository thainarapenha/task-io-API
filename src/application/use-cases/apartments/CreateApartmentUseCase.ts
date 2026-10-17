import { AppError } from "@/application/errors/AppError";
import { Apartment } from "@/domain/entities/Apartment";
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository";
import { ApartmentRepository } from "@/domain/repositories/ApartmentRepository";

interface CreateApartmentRequest {
  userId: string;
  name: string;
}

interface CreateApartmentResponse {
  apartment: Apartment;
}

export class CreateApartmentUseCase {
  constructor(
    private readonly apartmentRepository: ApartmentRepository,
    private readonly apartmentMemberRepository: ApartmentMemberRepository,
  ) {}

  async execute(
    request: CreateApartmentRequest,
  ): Promise<CreateApartmentResponse> {
    const { userId, name } = request;

    if (!userId) {
      throw new AppError("User is required.", 401);
    }

    const normalizedName = name.trim();

    if (!normalizedName) {
      throw new AppError("Apartment name is required.", 400);
    }

    const existingMember =
      await this.apartmentMemberRepository.findByUserId(userId);

    if (existingMember) {
      throw new AppError(
        "User is already associated with an apartment.",
        409,
      );
    }

    const now = new Date();

    const apartment = new Apartment({
      id: crypto.randomUUID(),
      name: normalizedName,
      createdAt: now,
      updatedAt: now,
    });

    await this.apartmentRepository.createWithAdmin(apartment, userId);

    return { apartment };
  }
}