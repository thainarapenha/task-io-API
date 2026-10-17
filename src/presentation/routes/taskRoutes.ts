import { Router } from "express"

import { CreateTaskController } from "@/presentation/controllers/tasks/CreateTaskController"
import { ListTasksController } from "@/presentation/controllers/tasks/ListTasksController"
import { GetTaskController } from "@/presentation/controllers/tasks/GetTaskController"
import { UpdateTaskController } from "@/presentation/controllers/tasks/UpdateTaskController"
import { DeleteTaskController } from "@/presentation/controllers/tasks/DeleteTaskController"

export const taskRoutes = (
  createTaskController: CreateTaskController,
  listTasksController: ListTasksController,
  getTaskController: GetTaskController,
  updateTaskController: UpdateTaskController,
  deleteTaskController: DeleteTaskController,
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

  router.delete("/tasks/:id", async (req, res, next) => {
    try {
      await deleteTaskController.handle(req, res)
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