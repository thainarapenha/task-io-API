import { Router } from "express"

import { GetAuthenticatedUserController } from "@/presentation/controllers/users/GetAuthenticatedUserController"

export const userRoutes = (
  getAuthenticatedUserController: GetAuthenticatedUserController,
) => {
  const router = Router()

  router.get("/users/me", async (req, res, next) => {
    try {
      await getAuthenticatedUserController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  return router
}
