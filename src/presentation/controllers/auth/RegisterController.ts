import { Request, Response } from "express";

import { RegisterUseCase } from "@/application/use-cases/auth/RegisterUseCase";
import { registerSchema } from "@/presentation/schemas/auth/registerSchema";

export class RegisterController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
  ) {}

  async handle(req: Request, res: Response): Promise<Response> {
    const data = registerSchema.parse(req.body);

    const result = await this.registerUseCase.execute(data);

    return res.status(201).json(result);
  }
}