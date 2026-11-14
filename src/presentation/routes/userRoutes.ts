import { Router } from "express"

import { GetAuthenticatedUserController } from "@/presentation/controllers/users/GetAuthenticatedUserController"
import { ChangePasswordController } from "@/presentation/controllers/users/ChangePasswordController"

export const userRoutes = (
  getAuthenticatedUserController: GetAuthenticatedUserController,
  changePasswordController: ChangePasswordController,
) => {
  const router = Router()

  router.get("/users/me", async (req, res, next) => {
    try {
      await getAuthenticatedUserController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  router.patch("/users/me/password", async (req, res, next) => {
    try {
      await changePasswordController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  return router
}
