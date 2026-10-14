import { AppError } from "@/application/errors/AppError";
import { PasswordService } from "@/application/services/PasswordService";
import { User } from "@/domain/entities/User";
import { UserRepository } from "@/domain/repositories/UserRepository";

interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

interface RegisterResponse {
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: Date;
  };
}

export class RegisterUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordService: PasswordService,
  ) {}

  async execute({
    name,
    email,
    password,
  }: RegisterRequest): Promise<RegisterResponse> {
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName) {
      throw new AppError("Name is required.", 400);
    }

    if (!normalizedEmail) {
      throw new AppError("Email is required.", 400);
    }

    const existingUser =
      await this.userRepository.findByEmail(normalizedEmail);

    if (existingUser) {
      throw new AppError("Email is already registered.", 409);
    }

    const passwordHash = await this.passwordService.hash(password);
    const now = new Date();

    const user = new User({
      id: crypto.randomUUID(),
      name: normalizedName,
      email: normalizedEmail,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    });

    await this.userRepository.create(user);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    };
  }
}