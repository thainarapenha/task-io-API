import { calendarDate } from "@/application/services/taskDates"
import { Task, TaskOccurrence } from "@/domain/entities/Task"

function presentOccurrence(occurrence: TaskOccurrence) {
  return {
    id: occurrence.id,
    taskId: occurrence.taskId,
    scheduledDate: occurrence.scheduledDate.toISOString().slice(0, 10),
    status: occurrence.status(calendarDate(new Date())),
    completedAt: occurrence.completedAt,
    createdAt: occurrence.createdAt,
    updatedAt: occurrence.updatedAt,
    apartmentId: occurrence.apartmentId,
    taskDescription: occurrence.taskDescription,
    taskRoom: occurrence.taskRoom,
    responsibleMemberIdSnapshot: occurrence.responsibleMemberIdSnapshot,
    responsibleUserIdSnapshot: occurrence.responsibleUserIdSnapshot,
    responsibleNameSnapshot: occurrence.responsibleNameSnapshot,
  }
}

export function presentTask(task: Task) {
  return {
    id: task.id,
    apartmentId: task.apartmentId,
    responsibleMemberId: task.responsibleMemberId,
    room: task.room,
    description: task.description,
    recurrenceStartDate: task.recurrenceStartDate.toISOString().slice(0, 10),
    recurrenceIntervalWeeks: task.recurrenceIntervalWeeks,
    isActive: task.isActive,
    occurrences: task.occurrences.map(presentOccurrence),
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  }
}

export function presentTaskCreation(task: Task, occurrence: TaskOccurrence) {
  return { task: presentTask(task), firstOccurrence: presentOccurrence(occurrence) }
}
