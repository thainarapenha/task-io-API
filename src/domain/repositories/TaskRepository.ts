import { Task, TaskOccurrence } from "@/domain/entities/Task"

export interface TaskHistoryFilters {
  from?: Date
  to?: Date
  responsibleMemberId?: string
  room?: Task["room"]
  taskId?: string
  page: number
  limit: number
}

export interface PaginatedTaskOccurrences {
  items: TaskOccurrence[]
  total: number
}

export interface TaskRepository {
  create(task: Task, firstScheduledDate: Date): Promise<TaskOccurrence>
  findById(id: string): Promise<Task | null>
  findByApartmentId(apartmentId: string): Promise<Task[]>
  findByResponsibleMemberId(
    responsibleMemberId: string,
    apartmentId: string,
  ): Promise<Task[]>
  findCompletedOccurrencesByApartmentId(
    apartmentId: string,
    filters: TaskHistoryFilters,
  ): Promise<PaginatedTaskOccurrences>
  ensureOccurrences(apartmentId: string, today: Date, windowEnd: Date): Promise<void>
  updateOccurrence(apartmentId: string, id: string, status: "pending" | "completed"): Promise<boolean>
  delete(taskId: string, apartmentId: string): Promise<boolean>
  update(task: Task): Promise<Task>
}
