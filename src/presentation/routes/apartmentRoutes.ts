import { Router } from "express";

import { CreateApartmentController } from "@/presentation/controllers/apartments/CreateApartmentController";
import { GenerateApartmentInviteCodeController } from "@/presentation/controllers/apartments/GenerateApartmentInviteCodeController";

export const apartmentRoutes = (
  createApartmentController: CreateApartmentController,
  generateApartmentInviteCodeController: GenerateApartmentInviteCodeController,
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

  return router;
};