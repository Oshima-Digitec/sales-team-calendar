import { useState } from 'react'
import { parseISO, format } from 'date-fns'
import { Plus, MapPin, Clock, Users } from 'lucide-react'
import { useStore } from '../store/useStore'
import { getEventsForDay, formatDate, timeHours, HOUR_HEIGHT, DAY_START_HOUR, getTopOffset, getDurationMinutes } from '../utils/dateUtils'
import { CATEGORY_STYLES } from '../utils/eventUtils'
import EventModal from '../components/modals/EventModal'
import Avatar from '../components/ui/Avatar'
import { CalendarEvent } from '../types'

const TODAY = new Date('2026-03-17')

export default function TodayPage() {
  const { currentUser, events, users } = useStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [newEventHour, setNewEventHour] = useState(10)

  if (!currentUser) return null

  const myEvents = events.filter(e => e.participants.includes(currentUser.id))
  const todayEvents = getEventsForDay(myEvents, TODAY)
  const upcomingEvents = getEventsForDay(myEvents, TODAY).filter(e => !e.allDay)
  const allDayEvents = todayEvents.filter(e => e.allDay)

  // Stats
  const totalToday = todayEvents.length
  const teamTodayMap: Record<string, CalendarEvent[]> = {}
  users.forEach(u => {
    teamTodayMap[u.id] = getEventsForDay(events.filter(e => e.participants.includes(u.id)), TODAY)
  })

  const openEvent = (event: CalendarEvent) => { setSelectedEvent(event); setModalOpen(true) }
  const openNew = (h?: number) => { setSelectedEvent(null); setNewEventHour(h ?? 10); setModalOpen(true) }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 font-medium">{formatDate(TODAY, 'yyyy年M月d日')} • {formatDate(TODAY, 'EEEE')}</p>
            <h1 className="text-xl font-bold text-gray-900 mt-0.5">今日のスケジュール</h1>
          </div>
          <button
            onClick={() => openNew()}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus size={16} /> 予定を追加
          </button>
        </div>

        {/* Stat chips */}
        <div className="flex gap-3 mt-3">
          <div className="flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold">
            <Clock size={12} /> 本日 {totalToday} 件
          </div>
          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold">
            <Users size={12} /> チーム {users.length} 名稼働中
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: My schedule timeline */}
        <div className="flex-1 overflow-y-auto">
          {/* All-day strip */}
          {allDayEvents.length > 0 && (
            <div className="bg-gray-50 border-b border-gray-200 px-6 py-2.5 space-y-1.5">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">終日</p>
              {allDayEvents.map(event => {
                const style = CATEGORY_STYLES[event.category]
                return (
                  <button
                    key={event.id}
                    onClick={() => openEvent(event)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl ${style.bg} ${style.text} border-l-4 ${style.border} hover:opacity-80 transition-opacity`}
                  >
                    <span className="text-sm font-semibold">{event.title}</span>
                  </button>
                )
              })}
            </div>
          )}

          {/* Timeline */}
          <div className="relative px-6" style={{ height: timeHours.length * HOUR_HEIGHT + 40 }}>
            {/* Time grid */}
            {timeHours.map(h => (
              <div
                key={h}
                className="absolute left-0 right-0 flex items-start cursor-pointer hover:bg-indigo-50/20 transition-colors"
                style={{ top: (h - DAY_START_HOUR) * HOUR_HEIGHT + 20, height: HOUR_HEIGHT }}
                onClick={() => openNew(h)}
              >
                <span className="text-xs text-gray-300 font-medium w-12 pt-0 text-right pr-3 flex-shrink-0">
                  {h}:00
                </span>
                <div className="flex-1 border-t border-gray-100 mt-0" />
              </div>
            ))}

            {/* Current time indicator */}
            <div
              className="absolute left-12 right-6 z-20 flex items-center"
              style={{ top: (10 - DAY_START_HOUR) * HOUR_HEIGHT + 30 }}
            >
              <div className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0 -ml-1.5" />
              <div className="flex-1 h-0.5 bg-red-400" />
            </div>

            {/* Events */}
            {upcomingEvents.map(event => {
              const top = getTopOffset(event.start) + 20
              const height = Math.max(getDurationMinutes(event.start, event.end), 40)
              const style = CATEGORY_STYLES[event.category]
              const participantUsers = users.filter(u => event.participants.includes(u.id) && u.id !== currentUser.id).slice(0, 3)

              return (
                <button
                  key={event.id}
                  onClick={() => openEvent(event)}
                  className={`absolute left-14 right-2 rounded-xl text-left overflow-hidden px-4 py-2 shadow-sm border-l-4 hover:shadow-md hover:scale-[1.005] transition-all z-10
                    ${style.bg} ${style.text} ${style.border}`}
                  style={{ top, height: height - 2 }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold leading-tight truncate">{event.title}</p>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs opacity-70">
                          {format(parseISO(event.start), 'H:mm')} – {format(parseISO(event.end), 'H:mm')}
                        </span>
                        {event.location && height > 50 && (
                          <span className="text-xs opacity-60 flex items-center gap-1 truncate">
                            <MapPin size={10} /> {event.location}
                          </span>
                        )}
                      </div>
                    </div>
                    {participantUsers.length > 0 && height > 60 && (
                      <div className="flex -space-x-1.5">
                        {participantUsers.map(u => (
                          <Avatar key={u.id} user={u} size="xs" />
                        ))}
                      </div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right: Team status panel */}
        <div className="w-72 border-l border-gray-200 bg-white overflow-y-auto">
          <div className="px-4 py-3 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700">チームの今日</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {users.map(u => {
              const uEvents = teamTodayMap[u.id] ?? []
              const current = uEvents.find(e => !e.allDay) ?? uEvents[0]
              const statusCategory = current?.category
              const statusStyle = statusCategory ? CATEGORY_STYLES[statusCategory] : null

              return (
                <div key={u.id} className="px-4 py-3 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <Avatar user={u} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{u.name}</p>
                      <p className="text-xs text-gray-400 truncate">{u.title}</p>
                    </div>
                    {statusStyle && (
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${statusStyle.bg} ${statusStyle.text}`}>
                        {statusCategory}
                      </span>
                    )}
                  </div>
                  {uEvents.length === 0 && (
                    <p className="text-xs text-gray-300 pl-10">予定なし</p>
                  )}
                  {uEvents.slice(0, 2).map(e => (
                    <div key={e.id} className="flex items-center gap-1.5 pl-10">
                      <div className={`w-1.5 h-1.5 rounded-full ${CATEGORY_STYLES[e.category].dot}`} />
                      <p className="text-xs text-gray-500 truncate">{e.title}</p>
                    </div>
                  ))}
                  {uEvents.length > 2 && (
                    <p className="text-xs text-indigo-400 pl-10">+{uEvents.length - 2} 件</p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <EventModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        event={selectedEvent}
        defaultDate={TODAY}
        defaultHour={newEventHour}
      />
    </div>
  )
}
