import { Request, Response } from "express"
import { UpdateOccurrenceUseCase } from "@/application/use-cases/tasks/UpdateOccurrenceUseCase"
import { updateOccurrenceSchema } from "@/presentation/schemas/tasks/updateOccurrenceSchema"

export class UpdateOccurrenceController {
  constructor(private readonly updateOccurrenceUseCase: UpdateOccurrenceUseCase) {}
  async handle(req: Request, res: Response): Promise<Response> {
    const data = updateOccurrenceSchema.parse(req.body)
    await this.updateOccurrenceUseCase.execute({
      userId: req.userId,
      occurrenceId: req.params.id as string,
      status: data.status,
    })
    return res.status(204).send()
  }
}
