import { Task, TaskOccurrence } from "@/domain/entities/Task"

export interface TaskRepository {
  create(task: Task, firstScheduledDate: Date): Promise<TaskOccurrence>
  findById(id: string): Promise<Task | null>
  findByApartmentId(apartmentId: string): Promise<Task[]>
  findByResponsibleMemberId(responsibleMemberId: string): Promise<Task[]>
  ensureOccurrences(apartmentId: string, today: Date, windowEnd: Date): Promise<void>
  updateOccurrence(apartmentId: string, id: string, status: "pending" | "completed"): Promise<boolean>
  delete(taskId: string, apartmentId: string): Promise<boolean>
  update(task: Task): Promise<Task>
}
