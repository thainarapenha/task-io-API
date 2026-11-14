import { Request, Response } from "express"

import { LeaveApartmentUseCase } from "@/application/use-cases/apartments/LeaveApartmentUseCase"

export class LeaveApartmentController {
  constructor(
    private readonly leaveApartmentUseCase: LeaveApartmentUseCase,
  ) {}

  async handle(req: Request, res: Response): Promise<Response> {
    await this.leaveApartmentUseCase.execute(req.userId)

    return res.status(204).send()
  }
}
