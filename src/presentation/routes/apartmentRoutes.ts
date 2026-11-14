import { Router } from "express"

import { CreateApartmentController } from "@/presentation/controllers/apartments/CreateApartmentController"
import { GenerateApartmentInviteCodeController } from "@/presentation/controllers/apartments/GenerateApartmentInviteCodeController"
import { JoinApartmentController } from "@/presentation/controllers/apartments/JoinApartmentController"
import { GetMyApartmentController } from "@/presentation/controllers/apartments/GetMyApartmentController"
import { ListApartmentMembersController } from "@/presentation/controllers/apartments/ListApartmentMembersController"
import { RemoveApartmentMemberController } from "@/presentation/controllers/apartments/RemoveApartmentMemberController"
import { TransferApartmentAdminController } from "@/presentation/controllers/apartments/TransferApartmentAdminController"
import { LeaveApartmentController } from "@/presentation/controllers/apartments/LeaveApartmentController"

export const apartmentRoutes = (
  createApartmentController: CreateApartmentController,
  generateApartmentInviteCodeController: GenerateApartmentInviteCodeController,
  joinApartmentController: JoinApartmentController,
  getMyApartmentController: GetMyApartmentController,
  listApartmentMembersController: ListApartmentMembersController,
  removeApartmentMemberController: RemoveApartmentMemberController,
  transferApartmentAdminController: TransferApartmentAdminController,
  leaveApartmentController: LeaveApartmentController,
) => {
  const router = Router()

  router.post("/apartments", async (req, res, next) => {
    try {
      await createApartmentController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  router.post("/apartments/invite-code", async (req, res, next) => {
    try {
      await generateApartmentInviteCodeController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  router.post("/apartments/join", async (req, res, next) => {
    try {
      await joinApartmentController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  router.get("/apartments/me", async (req, res, next) => {
    try {
      await getMyApartmentController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })
  
  router.get("/apartments/members", async (req, res, next) => {
    try {
      await listApartmentMembersController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  router.delete("/apartments/members/:memberId", async (req, res, next) => {
    try {
      await removeApartmentMemberController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  router.delete("/apartments/membership", async (req, res, next) => {
    try {
      await leaveApartmentController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  router.patch("/apartments/admin", async (req, res, next) => {
    try {
      await transferApartmentAdminController.handle(req, res)
    } catch (error) {
      next(error)
    }
  })

  return router
}
