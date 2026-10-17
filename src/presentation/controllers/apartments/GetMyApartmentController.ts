
import { Request, Response } from "express";
import { GetMyApartmentUseCase } from "@/application/use-cases/apartments/GetMyApartmentUseCase";

export class GetMyApartmentController {
  constructor(
    private readonly getMyApartmentUseCase: GetMyApartmentUseCase,
  ) {}

  async handle(req: Request, res: Response): Promise<Response> {
    const result = await this.getMyApartmentUseCase.execute({
      userId: req.userId,
    });

    return res.status(200).json(result);
  }
}
