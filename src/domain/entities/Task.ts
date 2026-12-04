export const TASK_ROOMS = [
  "living_room",
  "kitchen",
  "bedroom",
  "balcony",
  "garage",
  "bathroom",
  "laundry_area",
  "bills",
  "other",
] as const

export type TaskRoom = typeof TASK_ROOMS[number]

export type RecurrenceIntervalWeeks = 1 | 2 | 3 | 4

export type TaskStatus =
  | "pending"
  | "completed"
  | "overdue"
  | "cancelled"

export type TaskOccurrencePersistedStatus =
  | "pending"
  | "completed"
  | "cancelled"

export interface TaskOccurrenceProps {
  id: string
  taskId: string | null
  scheduledDate: Date
  status: TaskOccurrencePersistedStatus
  completedAt: Date | null
  createdAt: Date
  updatedAt: Date
  apartmentId: string
  taskDescription: string
  taskRoom: TaskRoom
  responsibleMemberIdSnapshot: string | null
  responsibleUserIdSnapshot: string | null
  responsibleNameSnapshot: string | null
}

export class TaskOccurrence {
  constructor(private readonly props: TaskOccurrenceProps) {}

  get id() {
    return this.props.id
  }

  get taskId() {
    return this.props.taskId
  }

  get apartmentId() {
    return this.props.apartmentId
  }

  get taskDescription() {
    return this.props.taskDescription
  }

  get taskRoom() {
    return this.props.taskRoom
  }

  get responsibleMemberIdSnapshot() {
    return this.props.responsibleMemberIdSnapshot
  }

  get responsibleUserIdSnapshot() {
    return this.props.responsibleUserIdSnapshot
  }

  get responsibleNameSnapshot() {
    return this.props.responsibleNameSnapshot
  }

  get scheduledDate() {
    return this.props.scheduledDate
  }

  get persistedStatus() {
    return this.props.status
  }

  get completedAt() {
    return this.props.completedAt
  }

  get createdAt() {
    return this.props.createdAt
  }

  get updatedAt() {
    return this.props.updatedAt
  }

  status(today: Date): TaskStatus {
    if (this.props.status === "cancelled") return "cancelled"
    if (this.props.status === "completed") return "completed"

    return this.props.scheduledDate < today
      ? "overdue"
      : "pending"
  }
}

interface TaskProps {
  id: string
  apartmentId: string
  responsibleMemberId: string | null
  room: TaskRoom
  description: string
  recurrenceStartDate: Date
  recurrenceIntervalWeeks: RecurrenceIntervalWeeks | null
  createdAt: Date
  updatedAt: Date
  occurrences?: TaskOccurrence[]
}

export class Task {
  private readonly props: TaskProps

  constructor(props: TaskProps) {
    this.props = props
  }

  get id(): string {
    return this.props.id
  }

  get apartmentId(): string {
    return this.props.apartmentId
  }

  get responsibleMemberId(): string | null {
    return this.props.responsibleMemberId
  }

  get room(): TaskRoom {
    return this.props.room
  }

  get description(): string {
    return this.props.description
  }

  get recurrenceStartDate(): Date {
    return this.props.recurrenceStartDate
  }

  get recurrenceIntervalWeeks(): RecurrenceIntervalWeeks | null {
    return this.props.recurrenceIntervalWeeks
  }

  get occurrences(): TaskOccurrence[] {
    return this.props.occurrences ?? []
  }

  get createdAt(): Date {
    return this.props.createdAt
  }

  get updatedAt(): Date {
    return this.props.updatedAt
  }
}
