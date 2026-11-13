import { TaskOccurrence } from "@/domain/entities/Task"

export function presentTaskHistoryOccurrence(occurrence: TaskOccurrence) {
  return {
    id: occurrence.id,
    taskId: occurrence.taskId,
    description: occurrence.taskDescription,
    room: occurrence.taskRoom,
    responsible: {
      memberId: occurrence.responsibleMemberIdSnapshot,
      userId: occurrence.responsibleUserIdSnapshot,
      name: occurrence.responsibleNameSnapshot,
    },
    apartmentId: occurrence.apartmentId,
    scheduledDate: occurrence.scheduledDate.toISOString().slice(0, 10),
    completedAt: occurrence.completedAt,
  }
}
