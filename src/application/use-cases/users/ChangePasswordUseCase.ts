import { AppError } from "@/application/errors/AppError"
import {
  isValidNewPassword,
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_LENGTH,
  passwordByteLength,
} from "@/application/services/passwordPolicy"
import { PasswordService } from "@/application/services/PasswordService"
import { UserRepository } from "@/domain/repositories/UserRepository"

interface ChangePasswordRequest {
  userId: string
  currentPassword: string
  newPassword: string
}

export class ChangePasswordUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordService: PasswordService,
  ) {}

  async execute({
    userId,
    currentPassword,
    newPassword,
  }: ChangePasswordRequest): Promise<void> {
    if (!userId) {
      throw new AppError("User is required.", 401)
    }

    if (typeof currentPassword !== "string" || !currentPassword) {
      throw new AppError("Current password is required.", 400)
    }

    if (typeof newPassword !== "string") {
      throw new AppError("New password is required.", 400)
    }

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      throw new AppError(
        `New password must have at least ${MIN_PASSWORD_LENGTH} characters.`,
        400,
      )
    }

    if (passwordByteLength(newPassword) > MAX_PASSWORD_BYTES) {
      throw new AppError(
        `New password must not exceed ${MAX_PASSWORD_BYTES} bytes in UTF-8.`,
        400,
      )
    }

    if (!isValidNewPassword(newPassword)) {
      throw new AppError("Invalid new password.", 400)
    }

    const user = await this.userRepository.findByUserId(userId)

    if (!user) {
      throw new AppError("User not found.", 404)
    }

    if (!user.passwordHash) {
      throw new AppError("User does not have a local password.", 409)
    }

    const currentPasswordMatches = await this.passwordService.compare(
      currentPassword,
      user.passwordHash,
    )

    if (!currentPasswordMatches) {
      throw new AppError("Invalid current password.", 401)
    }

    if (currentPassword === newPassword) {
      throw new AppError(
        "The new password must differ from the current password.",
        409,
      )
    }

    const passwordHash = await this.passwordService.hash(newPassword)

    await this.userRepository.updatePasswordHash(user.id, passwordHash)
  }
}
