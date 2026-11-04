import { Router } from "express"

import { CreateTaskController } from "@/presentation/controllers/tasks/CreateTaskController"
import { ListTasksController } from "@/presentation/controllers/tasks/ListTasksController"
import { GetTaskController } from "@/presentation/controllers/tasks/GetTaskController"
import { UpdateTaskController } from "@/presentation/controllers/tasks/UpdateTaskController"
import { DeleteTaskController } from "@/presentation/controllers/tasks/DeleteTaskController"
import { UpdateOccurrenceController } from "@/presentation/controllers/tasks/UpdateOccurrenceController"
import { CancelTaskOccurrenceController } from "@/presentation/controllers/tasks/CancelTaskOccurrenceController"

export const taskRoutes = (
  createTaskController: CreateTaskController,
  listTasksController: ListTasksController,
  getTaskController: GetTaskController,
  updateTaskController: UpdateTaskController,
  deleteTaskController: DeleteTaskController,
  updateOccurrenceController: UpdateOccurrenceController,
  cancelTaskOccurrenceController: CancelTaskOccurrenceController,
) => {
  const router = Router()

  router.get("/tasks", async(req, res, next) => {
    try {
      await listTasksController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  router.get("/tasks/:id", async (req, res, next) => {
    try {
      await getTaskController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  router.patch("/tasks/:id", async (req, res, next) => {
    try {
      await updateTaskController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  router.patch("/task-occurrences/:id", async (req, res, next) => {
    try {
      await updateOccurrenceController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  router.delete("/tasks/:id/occurrences/:occurrenceId", async (req, res, next) => {
      try {
        await deleteTaskController.handle(req, res)
      } catch (error) {
        next(error)
      }
    },
  )

  router.delete("/task-occurrences/:id", async (req, res, next) => {
    try {
      await cancelTaskOccurrenceController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  router.post("/tasks", async(req, res, next) => {
    try {
      await createTaskController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  return router
}
