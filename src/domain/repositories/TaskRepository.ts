import { Task, TaskOccurrence } from "@/domain/entities/Task"

export interface TaskRepository {
  create(task: Task, firstScheduledDate: Date): Promise<TaskOccurrence>
  findById(id: string): Promise<Task | null>
  findByApartmentId(apartmentId: string): Promise<Task[]>
  findByResponsibleMemberId(responsibleMemberId: string): Promise<Task[]>
  ensureOccurrences(apartmentId: string, today: Date, windowEnd: Date): Promise<void>
  updateOccurrence(apartmentId: string, id: string, status: "pending" | "completed"): Promise<boolean>
  cancelOccurrence(apartmentId: string, occurrenceId: string): Promise<boolean>
  endRecurrence(taskId: string, occurrenceId: string): Promise<boolean>
  // deleteFuturePendingOccurrences(taskId: string, fromDate: Date): Promise<void>
  update(task: Task): Promise<Task>
  deactivate(id: string): Promise<void>
}
