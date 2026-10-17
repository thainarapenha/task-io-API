import { Router } from "express";

import { LoginController } from "@/presentation/controllers/auth/LoginController";
import { RegisterController } from "@/presentation/controllers/auth/RegisterController";

export const authRoutes = (
  loginController: LoginController,
  registerController: RegisterController,
) => {
  const router = Router();

  router.post("/auth/register", async (req, res, next) => {
    try {
      await registerController.handle(req, res);
    } catch (error) {
      next(error);
    }
  });

  router.post("/auth/login", async (req, res, next) => {
    try {
      await loginController.handle(req, res);
    } catch (error) {
      next(error);
    }
  });

  return router;
};