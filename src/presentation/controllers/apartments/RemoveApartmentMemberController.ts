
import { Request, Response } from "express";
import { RemoveApartmentMemberUseCase } from "@/application/use-cases/apartments/RemoveApartmentMemberUseCase";
import { AppError } from "@/application/errors/AppError";

export class RemoveApartmentMemberController {
  constructor(
    private readonly removeApartmentMemberUseCase: RemoveApartmentMemberUseCase,
  ) {}

  async handle(req: Request, res: Response): Promise<Response> {
    const { memberId } = req.params;

    if (typeof memberId !== "string") {
      throw new AppError("Invalid member ID.", 400);
    }

    await this.removeApartmentMemberUseCase.execute(
      req.userId,
      memberId,
    );

    return res.status(204).send();
  }
}
