export type UserRole = 'user' | 'manager' | 'admin'

export type EventCategory =
  | '外出訪問'
  | '社内会議'
  | '在宅勤務'
  | '休暇'
  | '研修'
  | 'その他'

export type EventVisibility = 'public' | 'team' | 'title-only' | 'private'

export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly'

export type LeaveType = '有給休暇' | '特別休暇' | '代休'
export type LeaveStatus = 'pending' | 'approved' | 'rejected'
export type NotificationType = 'event_change' | 'leave_request' | 'leave_result' | 'event_invite'

export interface User {
  id: string
  name: string
  email: string
  password: string
  role: UserRole
  color: string        // tailwind bg color class
  initials: string
  title: string
  phone: string
  remainingLeave: number
}

export interface CalendarEvent {
  id: string
  title: string
  start: string        // ISO string
  end: string          // ISO string
  allDay: boolean
  category: EventCategory
  description?: string
  location?: string
  participants: string[]   // user IDs
  visibility: EventVisibility
  createdBy: string        // user ID
  recurrence: RecurrenceType
}

export interface LeaveRequest {
  id: string
  userId: string
  type: LeaveType
  startDate: string   // YYYY-MM-DD
  endDate: string     // YYYY-MM-DD
  reason: string
  status: LeaveStatus
  createdAt: string
  reviewedAt?: string
  reviewedBy?: string
}

export interface AppNotification {
  id: string
  userId: string      // recipient
  type: NotificationType
  message: string
  read: boolean
  createdAt: string
  relatedEventId?: string
  relatedLeaveId?: string
}
