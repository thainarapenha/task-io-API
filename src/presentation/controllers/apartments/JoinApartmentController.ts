import { Request, Response } from "express";

import { JoinApartmentUseCase } from "@/application/use-cases/apartments/JoinApartmentUseCase";
import { joinApartmentSchema } from "@/presentation/schemas/apartments/joinApartmentSchema";

export class JoinApartmentController {
  constructor(
    private readonly joinApartmentUseCase: JoinApartmentUseCase,
  ) {}

  async handle(req: Request, res: Response): Promise<Response> {
    const { inviteCode } = joinApartmentSchema.parse(req.body);

    const result = await this.joinApartmentUseCase.execute({
      userId: req.userId,
      inviteCode,
    });

    return res.status(200).json(result);
  }
}