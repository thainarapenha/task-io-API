
import { Request, Response } from "express";
import { ListApartmentMembersUseCase } from "@/application/use-cases/apartments/ListApartmentMembersUseCase";

export class ListApartmentMembersController {
  constructor(
    private readonly listApartmentMembersUseCase: ListApartmentMembersUseCase,
  ) {}

  async handle(req: Request, res: Response): Promise<Response> {
    const members = await this.listApartmentMembersUseCase.execute(
      req.userId,
    );

    return res.status(200).json({ members });
  }
}
