import { Request, Response } from "express"

import { CancelTaskOccurrenceUseCase } from "@/application/use-cases/tasks/CancelTaskOccurrenceUseCase"

export class CancelTaskOccurrenceController {
  constructor(
    private readonly cancelTaskOccurrenceUseCase: CancelTaskOccurrenceUseCase,
  ) {}

  async handle(req: Request, res: Response): Promise<Response> {
    await this.cancelTaskOccurrenceUseCase.execute({
      userId: req.userId,
      occurrenceId: req.params.id as string,
    })

    return res.status(204).send()
  }
}