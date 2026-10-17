import { AppError } from "@/application/errors/AppError";
import { ApartmentMemberRepository } from "@/domain/repositories/ApartmentMemberRepository";
import { Task } from "@/domain/entities/Task";
import { TaskRepository } from "@/domain/repositories/TaskRepository";

export class ListTasksUseCase {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly apartmentMemberRepository: ApartmentMemberRepository,
  ) {}

  
  async execute(userId: string): Promise<Task[]> {
    const apartmentMember =
      await this.apartmentMemberRepository.findByUserId(userId);

    if (!apartmentMember) {
      throw new AppError("User is not associated with an apartment.", 403);
    }

    const now = new Date();

    const startDate = new Date(now);
    startDate.setDate(now.getDate() - now.getDay());
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 7);

    return this.taskRepository.findByApartmentId(
      apartmentMember.apartmentId,
      startDate,
      endDate,
    );
  }
}