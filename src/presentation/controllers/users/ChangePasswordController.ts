import { Request, Response } from "express"

import { ChangePasswordUseCase } from "@/application/use-cases/users/ChangePasswordUseCase"
import { changePasswordSchema } from "@/presentation/schemas/users/changePasswordSchema"

export class ChangePasswordController {
  constructor(
    private readonly changePasswordUseCase: ChangePasswordUseCase,
  ) {}

  async handle(req: Request, res: Response): Promise<Response> {
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body)

    await this.changePasswordUseCase.execute({
      userId: req.userId,
      currentPassword,
      newPassword,
    })

    return res.status(204).send()
  }
}
