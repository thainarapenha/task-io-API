import { randomInt } from "node:crypto";

import { AppError } from "@/application/errors/AppError";
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository";
import { ApartmentRepository } from "@/domain/repositories/ApartmentRepository";

interface GenerateApartmentInviteCodeRequest {
  userId: string;
}

interface GenerateApartmentInviteCodeResponse {
  inviteCode: string;
}

export class GenerateApartmentInviteCodeUseCase {
  constructor(
    private readonly apartmentRepository: ApartmentRepository,
    private readonly apartmentMemberRepository: ApartmentMemberRepository,
  ) {}

  async execute({
    userId,
  }: GenerateApartmentInviteCodeRequest): Promise<GenerateApartmentInviteCodeResponse> {
    if (!userId) {
      throw new AppError("User is required.", 401);
    }

    const member = await this.apartmentMemberRepository.findByUserId(userId);

    if (!member) {
      throw new AppError("User is not associated with an apartment.", 404);
    }

    if (member.role !== "admin") {
      throw new AppError("Only the apartment admin can generate an invite code.", 403);
    }

    const existingCode =
      await this.apartmentRepository.findInviteCodeByApartmentId(
        member.apartmentId,
      );

    if (existingCode) {
      return { inviteCode: existingCode };
    }

    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const codeLength = 8;

    const inviteCode = Array.from(
      { length: codeLength },
      () => characters[randomInt(characters.length)],
    ).join("");

    await this.apartmentRepository.setInviteCode(
      member.apartmentId,
      inviteCode,
    );

    return { inviteCode };
  }
}