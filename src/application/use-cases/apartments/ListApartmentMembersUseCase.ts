
import { AppError } from "@/application/errors/AppError";
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository";
import { UserRepository } from "@/domain/repositories/UserRepository";

interface ApartmentMemberResponse {
  id: string;
  name: string;
  email: string;
  role: "admin" | "member";
  createdAt: Date;
}

export class ListApartmentMembersUseCase {
  constructor(
    private readonly apartmentMemberRepository: ApartmentMemberRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async execute(userId: string): Promise<ApartmentMemberResponse[]> {
    const currentMember =
      await this.apartmentMemberRepository.findByUserId(userId);

    if (!currentMember) {
      throw new AppError("User is not associated with an apartment.", 403);
    }

    const members =
      await this.apartmentMemberRepository.findByApartmentId(
        currentMember.apartmentId,
      );

    const membersWithUsers = await Promise.all(
      members.map(async (member) => {
        const user = await this.userRepository.findByUserId(member.userId);

        if (!user) {
          throw new AppError("Member user not found.", 404);
        }

        return {
          id: member.id,
          name: user.name,
          email: user.email,
          role: member.role,
          createdAt: member.createdAt,
        };
      }),
    );

    return membersWithUsers;
  }
}
