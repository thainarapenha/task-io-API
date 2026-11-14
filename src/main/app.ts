import express from "express"

import { LoginUseCase } from "@/application/use-cases/auth/LoginUseCase"
import { CreateTaskUseCase } from "@/application/use-cases/tasks/CreateTaskUseCase"
import { ListTasksUseCase } from "@/application/use-cases/tasks/ListTasksUseCase"
import { GetTaskUseCase } from "@/application/use-cases/tasks/GetTaskUseCase"
import { GenerateApartmentInviteCodeUseCase } from "@/application/use-cases/apartments/GenerateApartmentInviteCodeUseCase"
import { GetMyApartmentUseCase } from "@/application/use-cases/apartments/GetMyApartmentUseCase"
import { ListApartmentMembersUseCase } from "@/application/use-cases/apartments/ListApartmentMembersUseCase"
import { RemoveApartmentMemberUseCase } from "@/application/use-cases/apartments/RemoveApartmentMemberUseCase"
import { TransferApartmentAdminUseCase } from "@/application/use-cases/apartments/TransferApartmentAdminUseCase"
import { LeaveApartmentUseCase } from "@/application/use-cases/apartments/LeaveApartmentUseCase"

import { BcryptPasswordService } from "@/infrastructure/services/BcryptPasswordService"
import { JwtTokenService } from "@/infrastructure/services/JwtTokenService"

import { prisma } from "@/infrastructure/database/PrismaClient"
import { PrismaApartmentMemberRepository } from "@/infrastructure/database/PrismaApartmentMemberRepository"
import { PrismaTaskRepository } from "@/infrastructure/database/PrismaTaskRepository"
import { PrismaUserRepository } from "@/infrastructure/database/PrismaUserRepository"
import { PrismaApartmentRepository } from "@/infrastructure/database/PrismaApartmentRepository"

import { LoginController } from "@/presentation/controllers/auth/LoginController"
import { CreateTaskController } from "@/presentation/controllers/tasks/CreateTaskController"
import { ListTasksController } from "@/presentation/controllers/tasks/ListTasksController"
import { GetTaskController } from "@/presentation/controllers/tasks/GetTaskController"
import { UpdateTaskController } from "@/presentation/controllers/tasks/UpdateTaskController"
import { DeleteTaskController } from "@/presentation/controllers/tasks/DeleteTaskController"
import { UpdateOccurrenceController } from "@/presentation/controllers/tasks/UpdateOccurrenceController"
import { ListTaskHistoryController } from "@/presentation/controllers/tasks/ListTaskHistoryController"
import { ListTaskHistoryUseCase } from "@/application/use-cases/tasks/ListTaskHistoryUseCase"
import { UpdateOccurrenceUseCase } from "@/application/use-cases/tasks/UpdateOccurrenceUseCase"
import { CreateApartmentController } from "@/presentation/controllers/apartments/CreateApartmentController"
import { RegisterController } from "@/presentation/controllers/auth/RegisterController"
import { GenerateApartmentInviteCodeController } from "@/presentation/controllers/apartments/GenerateApartmentInviteCodeController"
import { JoinApartmentController } from "@/presentation/controllers/apartments/JoinApartmentController"
import { GetMyApartmentController } from "@/presentation/controllers/apartments/GetMyApartmentController"
import { ListApartmentMembersController } from "@/presentation/controllers/apartments/ListApartmentMembersController"
import { RemoveApartmentMemberController } from "@/presentation/controllers/apartments/RemoveApartmentMemberController"
import { TransferApartmentAdminController } from "@/presentation/controllers/apartments/TransferApartmentAdminController"
import { LeaveApartmentController } from "@/presentation/controllers/apartments/LeaveApartmentController"
import { GetAuthenticatedUserController } from "@/presentation/controllers/users/GetAuthenticatedUserController"
import { ChangePasswordController } from "@/presentation/controllers/users/ChangePasswordController"

import { errorHandler } from "@/presentation/middlewares/errorHandler"

import { authRoutes } from "@/presentation/routes/authRoutes"
import { taskRoutes } from "@/presentation/routes/taskRoutes"
import { authMiddleware } from "@/presentation/middlewares/auth"
import { UpdateTaskUseCase } from "@/application/use-cases/tasks/UpdateTaskUseCase"
import { DeleteTaskUseCase } from "@/application/use-cases/tasks/DeleteTaskUseCase"
import { CreateApartmentUseCase } from "@/application/use-cases/apartments/CreateApartmentUseCase"
import { RegisterUseCase } from "@/application/use-cases/auth/RegisterUseCase"
import { JoinApartmentUseCase } from "@/application/use-cases/apartments/JoinApartmentUseCase"
import { GetAuthenticatedUserUseCase } from "@/application/use-cases/users/GetAuthenticatedUserUseCase"
import { ChangePasswordUseCase } from "@/application/use-cases/users/ChangePasswordUseCase"

import { apartmentRoutes } from "@/presentation/routes/apartmentRoutes"
import { userRoutes } from "@/presentation/routes/userRoutes"

export const app = express()

app.use(express.json())

const taskRepository = new PrismaTaskRepository(prisma)
const apartmentMemberRepository = new PrismaApartmentMemberRepository(prisma)
const userRepository = new PrismaUserRepository(prisma)
const apartmentRepository = new PrismaApartmentRepository(prisma)

const passwordService = new BcryptPasswordService()
const tokenService = new JwtTokenService()

const createTaskUseCase = new CreateTaskUseCase(taskRepository, apartmentMemberRepository)
const listTasksUseCase = new ListTasksUseCase(taskRepository, apartmentMemberRepository)
const getTaskUseCase = new GetTaskUseCase(taskRepository, apartmentMemberRepository)
const updateTaskUseCase = new UpdateTaskUseCase(taskRepository, apartmentMemberRepository)
const deleteTaskUseCase = new DeleteTaskUseCase(taskRepository, apartmentMemberRepository)
const updateOccurrenceUseCase = new UpdateOccurrenceUseCase(taskRepository, apartmentMemberRepository)
const listTaskHistoryUseCase = new ListTaskHistoryUseCase(taskRepository, apartmentMemberRepository)
const loginUseCase = new LoginUseCase(userRepository, passwordService, tokenService)
const createApartmentUseCase = new CreateApartmentUseCase(apartmentRepository, apartmentMemberRepository)
const registerUseCase = new RegisterUseCase(userRepository, passwordService)
const generateApartmentInviteCodeUseCase = new GenerateApartmentInviteCodeUseCase(apartmentRepository, apartmentMemberRepository)
const joinApartmentUseCase = new JoinApartmentUseCase(apartmentRepository, apartmentMemberRepository)
const getMyApartmentUseCase = new GetMyApartmentUseCase(apartmentMemberRepository, apartmentRepository)
const listApartmentMembersUseCase = new ListApartmentMembersUseCase(apartmentMemberRepository, userRepository)
const removeApartmentMemberUseCase = new RemoveApartmentMemberUseCase(apartmentMemberRepository)
const transferApartmentAdminUseCase = new TransferApartmentAdminUseCase(apartmentMemberRepository)
const leaveApartmentUseCase = new LeaveApartmentUseCase(apartmentMemberRepository)
const getAuthenticatedUserUseCase = new GetAuthenticatedUserUseCase(userRepository)
const changePasswordUseCase = new ChangePasswordUseCase(userRepository, passwordService)

const createTaskController = new CreateTaskController(createTaskUseCase)
const listTasksController = new ListTasksController(listTasksUseCase)
const getTaskController = new GetTaskController(getTaskUseCase)
const updateTaskController = new UpdateTaskController(updateTaskUseCase)
const deleteTaskController = new DeleteTaskController(deleteTaskUseCase)
const updateOccurrenceController = new UpdateOccurrenceController(updateOccurrenceUseCase)
const listTaskHistoryController = new ListTaskHistoryController(listTaskHistoryUseCase)
const loginController = new LoginController(loginUseCase)
const createApartmentController = new CreateApartmentController(createApartmentUseCase)
const registerController = new RegisterController(registerUseCase)
const generateApartmentInviteCodeController = new GenerateApartmentInviteCodeController(generateApartmentInviteCodeUseCase)
const joinApartmentController = new JoinApartmentController(joinApartmentUseCase)
const getMyApartmentController = new GetMyApartmentController(getMyApartmentUseCase)
const listApartmentMembersController = new ListApartmentMembersController(listApartmentMembersUseCase)
const removeApartmentMemberController = new RemoveApartmentMemberController(removeApartmentMemberUseCase)
const transferApartmentAdminController = new TransferApartmentAdminController(transferApartmentAdminUseCase)
const leaveApartmentController = new LeaveApartmentController(leaveApartmentUseCase)
const getAuthenticatedUserController = new GetAuthenticatedUserController(getAuthenticatedUserUseCase)
const changePasswordController = new ChangePasswordController(changePasswordUseCase)

app.use(authRoutes(loginController, registerController))

app.use(
  authMiddleware(tokenService),
  userRoutes(getAuthenticatedUserController, changePasswordController),
)

app.use(
  authMiddleware(tokenService),
  apartmentRoutes(
    createApartmentController,
    generateApartmentInviteCodeController,
    joinApartmentController,
    getMyApartmentController,
    listApartmentMembersController,
    removeApartmentMemberController,
    transferApartmentAdminController,
    leaveApartmentController,
  ),
  taskRoutes(
    createTaskController,
    listTasksController,
    getTaskController,
    updateTaskController,
    deleteTaskController,
    updateOccurrenceController,
    listTaskHistoryController,
  ),
)

app.use(errorHandler)

app.get("/", (req, res) => {
  res.json({
    message: "Olá mundo!",
    status: "success",
  })
})
