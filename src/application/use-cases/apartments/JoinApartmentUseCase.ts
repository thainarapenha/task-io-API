import { AppError } from "@/application/errors/AppError";
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository";
import { ApartmentRepository } from "@/domain/repositories/ApartmentRepository";

interface JoinApartmentRequest {
  userId: string;
  inviteCode: string;
}

interface JoinApartmentResponse {
  apartment: {
    id: string;
    name: string;
  };
  member: {
    id: string;
    userId: string;
    apartmentId: string;
    role: string;
  };
}

export class JoinApartmentUseCase {
  constructor(
    private readonly apartmentRepository: ApartmentRepository,
    private readonly apartmentMemberRepository: ApartmentMemberRepository,
  ) {}

  async execute({
    userId,
    inviteCode,
  }: JoinApartmentRequest): Promise<JoinApartmentResponse> {
    if (!userId) {
      throw new AppError("User is required.", 401);
    }

    const normalizedCode = inviteCode.trim().toUpperCase();

    if (!normalizedCode) {
      throw new AppError("Invite code is required.", 400);
    }

    const existingMember =
      await this.apartmentMemberRepository.findByUserId(userId);

    if (existingMember) {
      throw new AppError(
        "User is already associated with an apartment.",
        409,
      );
    }

    const apartment =
      await this.apartmentRepository.findByInviteCode(normalizedCode);

    if (!apartment) {
      throw new AppError("Invalid invite code.", 404);
    }

    const member = await this.apartmentMemberRepository.createMember(
      userId,
      apartment.id,
    );

    return {
      apartment: {
        id: apartment.id,
        name: apartment.name,
      },
      member: {
        id: member.id,
        userId: member.userId,
        apartmentId: member.apartmentId,
        role: member.role,
      },
    };
  }
}