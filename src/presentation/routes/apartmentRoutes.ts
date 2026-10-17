import { Router } from "express";

import { CreateApartmentController } from "@/presentation/controllers/apartments/CreateApartmentController";
import { GenerateApartmentInviteCodeController } from "@/presentation/controllers/apartments/GenerateApartmentInviteCodeController";
import { JoinApartmentController } from "@/presentation/controllers/apartments/JoinApartmentController";

export const apartmentRoutes = (
  createApartmentController: CreateApartmentController,
  generateApartmentInviteCodeController: GenerateApartmentInviteCodeController,
  joinApartmentController: JoinApartmentController,
) => {
  const router = Router();

  router.post("/apartments", async (req, res, next) => {
    try {
      await createApartmentController.handle(req, res);
    } catch (error) {
      next(error);
    }
  });

  router.post("/apartments/invite-code", async (req, res, next) => {
    try {
      await generateApartmentInviteCodeController.handle(req, res);
    } catch (error) {
      next(error);
    }
  });

  router.post("/apartments/join", async (req, res, next) => {
    try {
      await joinApartmentController.handle(req, res);
    } catch (error) {
      next(error);
    }
  });

  return router;
};