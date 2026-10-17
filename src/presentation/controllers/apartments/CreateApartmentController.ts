import { Request, Response } from "express";

import { CreateApartmentUseCase } from "@/application/use-cases/apartments/CreateApartmentUseCase";
import { createApartmentSchema } from "@/presentation/schemas/apartments/createApartmentSchema";

export class CreateApartmentController {
  constructor(
    private readonly createApartmentUseCase: CreateApartmentUseCase,
  ) {}

  async handle(req: Request, res: Response) {
    const data = createApartmentSchema.parse(req.body);

    const result = await this.createApartmentUseCase.execute({
      ...data,
      userId: req.userId,
    });

    return res.status(201).json(result);
  }
}