import { Request, Response } from "express"
import { ListTaskHistoryUseCase } from "@/application/use-cases/tasks/ListTaskHistoryUseCase"
import { taskHistorySchema } from "@/presentation/schemas/tasks/taskHistorySchema"
import { presentTaskHistoryOccurrence } from "@/presentation/presenters/taskHistoryPresenter"

export class ListTaskHistoryController {
  constructor(private readonly listTaskHistoryUseCase: ListTaskHistoryUseCase) {}

  async handle(req: Request, res: Response): Promise<Response> {
    const filters = taskHistorySchema.parse(req.query)
    const result = await this.listTaskHistoryUseCase.execute(req.userId, filters)

    return res.status(200).json({
      items: result.items.map(presentTaskHistoryOccurrence),
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
    })
  }
}
