import { Router } from "express";

import { CreateApartmentController } from "@/presentation/controllers/apartments/CreateApartmentController";

export const apartmentRoutes = (
  createApartmentController: CreateApartmentController,
) => {
  const router = Router();

  router.post("/apartments", async (req, res, next) => {
    try {
      await createApartmentController.handle(req, res);
    } catch (error) {
      next(error);
    }
  });

  return router;
};