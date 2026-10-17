import { Request, Response } from "express";

import { GenerateApartmentInviteCodeUseCase } from "@/application/use-cases/apartments/GenerateApartmentInviteCodeUseCase";

export class GenerateApartmentInviteCodeController {
  constructor(
    private readonly generateApartmentInviteCodeUseCase: GenerateApartmentInviteCodeUseCase,
  ) {}

  async handle(req: Request, res: Response): Promise<Response> {
    const result = await this.generateApartmentInviteCodeUseCase.execute({
      userId: req.userId,
    });

    return res.status(200).json(result);
  }
}