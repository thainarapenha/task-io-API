import { AppError } from "@/application/errors/AppError"
import { UserRepository } from "@/domain/repositories/UserRepository"

interface GetAuthenticatedUserRequest {
  userId: string
}

interface GetAuthenticatedUserResponse {
  id: string
  name: string
  email: string
  createdAt: Date
}

export class GetAuthenticatedUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
  ) {}

  async execute({
    userId,
  }: GetAuthenticatedUserRequest): Promise<GetAuthenticatedUserResponse> {
    const user = await this.userRepository.findByUserId(userId)

    if (!user) {
      throw new AppError("User not found.", 404)
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    }
  }
}
