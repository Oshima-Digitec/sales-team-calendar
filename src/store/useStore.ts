import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, CalendarEvent, LeaveRequest, AppNotification } from '../types'
import { USERS, INITIAL_EVENTS, INITIAL_LEAVE_REQUESTS, INITIAL_NOTIFICATIONS } from '../data/mockData'

interface AppState {
  // Auth
  currentUser: User | null
  login: (email: string, password: string) => boolean
  logout: () => void

  // Users
  users: User[]

  // Events
  events: CalendarEvent[]
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void
  deleteEvent: (id: string) => void

  // Leave requests
  leaveRequests: LeaveRequest[]
  submitLeaveRequest: (req: Omit<LeaveRequest, 'id' | 'createdAt'>) => void
  approveLeaveRequest: (id: string) => void
  rejectLeaveRequest: (id: string) => void

  // Notifications
  notifications: AppNotification[]
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void

  // UI state
  selectedDate: string   // YYYY-MM-DD
  setSelectedDate: (date: string) => void
}

let eventIdCounter = 100
let leaveIdCounter = 10
let notifIdCounter = 10

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: USERS,
      events: INITIAL_EVENTS,
      leaveRequests: INITIAL_LEAVE_REQUESTS,
      notifications: INITIAL_NOTIFICATIONS,
      selectedDate: '2026-03-17',

      login: (email, password) => {
        const user = USERS.find(u => u.email === email && u.password === password)
        if (user) {
          set({ currentUser: user })
          return true
        }
        return false
      },

      logout: () => set({ currentUser: null }),

      addEvent: (eventData) => {
        const id = `e${++eventIdCounter}`
        const event: CalendarEvent = { ...eventData, id }
        set(s => ({ events: [...s.events, event] }))

        // Notify participants
        const creator = get().users.find(u => u.id === eventData.createdBy)
        if (creator) {
          const newNotifs: AppNotification[] = eventData.participants
            .filter(pid => pid !== eventData.createdBy)
            .map(pid => ({
              id: `n${++notifIdCounter}`,
              userId: pid,
              type: 'event_invite' as const,
              message: `${creator.name}さんがあなたを「${eventData.title}」に招待しました`,
              read: false,
              createdAt: new Date().toISOString(),
              relatedEventId: id,
            }))
          set(s => ({ notifications: [...s.notifications, ...newNotifs] }))
        }
      },

      updateEvent: (id, updates) => {
        set(s => ({
          events: s.events.map(e => e.id === id ? { ...e, ...updates } : e),
        }))
        // Notify participants of change
        const event = get().events.find(e => e.id === id)
        const updater = get().currentUser
        if (event && updater) {
          const newNotifs: AppNotification[] = event.participants
            .filter(pid => pid !== updater.id)
            .map(pid => ({
              id: `n${++notifIdCounter}`,
              userId: pid,
              type: 'event_change' as const,
              message: `「${event.title}」の予定が変更されました`,
              read: false,
              createdAt: new Date().toISOString(),
              relatedEventId: id,
            }))
          set(s => ({ notifications: [...s.notifications, ...newNotifs] }))
        }
      },

      deleteEvent: (id) => {
        const event = get().events.find(e => e.id === id)
        const deleter = get().currentUser
        if (event && deleter) {
          const newNotifs: AppNotification[] = event.participants
            .filter(pid => pid !== deleter.id)
            .map(pid => ({
              id: `n${++notifIdCounter}`,
              userId: pid,
              type: 'event_change' as const,
              message: `「${event.title}」が削除されました`,
              read: false,
              createdAt: new Date().toISOString(),
              relatedEventId: id,
            }))
          set(s => ({
            events: s.events.filter(e => e.id !== id),
            notifications: [...s.notifications, ...newNotifs],
          }))
        } else {
          set(s => ({ events: s.events.filter(e => e.id !== id) }))
        }
      },

      submitLeaveRequest: (req) => {
        const id = `lr${++leaveIdCounter}`
        const newReq: LeaveRequest = { ...req, id, createdAt: new Date().toISOString() }
        set(s => ({ leaveRequests: [...s.leaveRequests, newReq] }))

        // Notify manager
        const requester = get().users.find(u => u.id === req.userId)
        const managers = get().users.filter(u => u.role === 'manager')
        if (requester) {
          const newNotifs: AppNotification[] = managers.map(m => ({
            id: `n${++notifIdCounter}`,
            userId: m.id,
            type: 'leave_request' as const,
            message: `${requester.name}さんが${req.type}を申請しました（${req.startDate}〜${req.endDate}）`,
            read: false,
            createdAt: new Date().toISOString(),
            relatedLeaveId: id,
          }))
          set(s => ({ notifications: [...s.notifications, ...newNotifs] }))
        }
      },

      approveLeaveRequest: (id) => {
        const req = get().leaveRequests.find(r => r.id === id)
        const reviewer = get().currentUser
        if (!req || !reviewer) return

        set(s => ({
          leaveRequests: s.leaveRequests.map(r =>
            r.id === id ? { ...r, status: 'approved', reviewedAt: new Date().toISOString(), reviewedBy: reviewer.id } : r
          ),
        }))

        // Auto-create leave event on calendar
        get().addEvent({
          title: req.type,
          start: `${req.startDate}T09:00:00`,
          end: `${req.endDate}T18:00:00`,
          allDay: true,
          category: '休暇',
          description: req.reason,
          location: '',
          participants: [req.userId],
          visibility: 'public',
          createdBy: reviewer.id,
          recurrence: 'none',
        })

        // Notify requester
        const requester = get().users.find(u => u.id === req.userId)
        if (requester) {
          set(s => ({
            notifications: [...s.notifications, {
              id: `n${++notifIdCounter}`,
              userId: req.userId,
              type: 'leave_result' as const,
              message: `${req.type}申請（${req.startDate}〜${req.endDate}）が承認されました`,
              read: false,
              createdAt: new Date().toISOString(),
              relatedLeaveId: id,
            }],
          }))
        }
      },

      rejectLeaveRequest: (id) => {
        const req = get().leaveRequests.find(r => r.id === id)
        const reviewer = get().currentUser
        if (!req || !reviewer) return

        set(s => ({
          leaveRequests: s.leaveRequests.map(r =>
            r.id === id ? { ...r, status: 'rejected', reviewedAt: new Date().toISOString(), reviewedBy: reviewer.id } : r
          ),
        }))

        set(s => ({
          notifications: [...s.notifications, {
            id: `n${++notifIdCounter}`,
            userId: req.userId,
            type: 'leave_result' as const,
            message: `${req.type}申請（${req.startDate}〜${req.endDate}）が却下されました`,
            read: false,
            createdAt: new Date().toISOString(),
            relatedLeaveId: id,
          }],
        }))
      },

      markNotificationRead: (id) => {
        set(s => ({
          notifications: s.notifications.map(n => n.id === id ? { ...n, read: true } : n),
        }))
      },

      markAllNotificationsRead: () => {
        const uid = get().currentUser?.id
        set(s => ({
          notifications: s.notifications.map(n => n.userId === uid ? { ...n, read: true } : n),
        }))
      },

      setSelectedDate: (date) => set({ selectedDate: date }),
    }),
    {
      name: 'sales-calendar-storage',
      partialize: (s) => ({
        currentUser: s.currentUser,
        events: s.events,
        leaveRequests: s.leaveRequests,
        notifications: s.notifications,
        selectedDate: s.selectedDate,
      }),
    }
  )
)
