import { Request, Response } from "express"

import { CreateTaskUseCase } from "@/application/use-cases/tasks/CreateTaskUseCase"
import { createTaskSchema } from "@/presentation/schemas/tasks/createTaskSchema"
import { presentTaskCreation } from "@/presentation/presenters/taskPresenter"

export class CreateTaskController {
  constructor(
    private readonly createTaskUseCase: CreateTaskUseCase,
  ) {}

  async handle(req: Request, res: Response) {
    const data = createTaskSchema.parse(req.body)

    const task = await this.createTaskUseCase.execute({
      ...data,
      userId: req.userId,
    })

    return res.status(201).json(presentTaskCreation(task.task, task.firstOccurrence))
  }
}
