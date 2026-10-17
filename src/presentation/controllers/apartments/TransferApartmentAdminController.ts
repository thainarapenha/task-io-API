
import { Request, Response } from "express";
import { TransferApartmentAdminUseCase } from "@/application/use-cases/apartments/TransferApartmentAdminUseCase";

export class TransferApartmentAdminController {
  constructor(
    private readonly transferApartmentAdminUseCase: TransferApartmentAdminUseCase,
  ) {}

  async handle(req: Request, res: Response) {
    const { newAdminId } = req.body;

    await this.transferApartmentAdminUseCase.execute({
      userId: req.userId!,
      newAdminId,
    });

    return res.status(204).send();
  }
}
