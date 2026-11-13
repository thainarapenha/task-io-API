import { Request, Response } from "express"

import { GetAuthenticatedUserUseCase } from "@/application/use-cases/users/GetAuthenticatedUserUseCase"

export class GetAuthenticatedUserController {
  constructor(
    private readonly getAuthenticatedUserUseCase: GetAuthenticatedUserUseCase,
  ) {}

  async handle(req: Request, res: Response): Promise<Response> {
    const user = await this.getAuthenticatedUserUseCase.execute({
      userId: req.userId,
    })

    return res.status(200).json(user)
  }
}
