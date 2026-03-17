import { useState } from 'react'
import { parseISO } from 'date-fns'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useStore } from '../store/useStore'
import {
  formatDate, addDays, subDays, isToday,
  getTopOffset, getDurationMinutes,
  HOUR_HEIGHT, DAY_START_HOUR, timeHours,
  getEventsForDay,
} from '../utils/dateUtils'
import { CATEGORY_STYLES } from '../utils/eventUtils'
import Avatar from '../components/ui/Avatar'
import EventModal from '../components/modals/EventModal'
import { CalendarEvent } from '../types'

export default function TeamDayPage() {
  const { currentUser, events, users } = useStore()
  const [currentDate, setCurrentDate] = useState(new Date('2026-03-17'))
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [newEventHour, setNewEventHour] = useState(10)

  if (!currentUser) return null

  const today = isToday(currentDate)
  const totalHeight = timeHours.length * HOUR_HEIGHT

  const openEvent = (e: CalendarEvent) => { setSelectedEvent(e); setModalOpen(true) }
  const openNew = (h: number) => { setSelectedEvent(null); setNewEventHour(h); setModalOpen(true) }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-3">
        <button onClick={() => setCurrentDate(new Date('2026-03-17'))} className="px-3 py-1.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          今日
        </button>
        <div className="flex items-center gap-1">
          <button onClick={() => setCurrentDate(subDays(currentDate, 1))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => setCurrentDate(addDays(currentDate, 1))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>
        <h2 className="text-lg font-bold text-gray-900 flex-1">
          {formatDate(currentDate, 'yyyy年M月d日（E）')}
          {today && <span className="ml-2 text-sm font-normal text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">今日</span>}
        </h2>
        <button
          onClick={() => openNew(10)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus size={16} /> 予定を追加
        </button>
      </div>

      {/* Scrollable team grid */}
      <div className="flex-1 overflow-auto">
        <div className="flex min-w-max">
          {/* Time gutter (sticky left) */}
          <div className="sticky left-0 z-20 bg-white border-r border-gray-200 w-14 flex-shrink-0">
            {/* Header spacer */}
            <div className="h-16 border-b border-gray-200" />
            {/* Time labels */}
            <div className="relative" style={{ height: totalHeight }}>
              {timeHours.map(h => (
                <div
                  key={h}
                  className="absolute w-full"
                  style={{ top: (h - DAY_START_HOUR) * HOUR_HEIGHT }}
                >
                  <span className="text-[11px] text-gray-400 font-medium absolute -top-2.5 right-2">{h}:00</span>
                </div>
              ))}
            </div>
          </div>

          {/* Member columns */}
          {users.map(user => {
            const userEvents = getEventsForDay(
              events.filter(e => e.participants.includes(user.id)),
              currentDate
            )
            const allDayEvts = userEvents.filter(e => e.allDay)
            const timedEvts  = userEvents.filter(e => !e.allDay)

            return (
              <div key={user.id} className="flex-shrink-0 w-44 border-r border-gray-100">
                {/* Member header */}
                <div className="h-16 border-b border-gray-200 px-2 py-1.5 flex flex-col items-center justify-center gap-1 bg-white sticky top-0 z-10">
                  <Avatar user={user} size="sm" />
                  <p className="text-xs font-medium text-gray-700 truncate w-full text-center">{user.name}</p>
                </div>

                {/* All-day strip */}
                {allDayEvts.length > 0 && (
                  <div className="border-b border-gray-100 bg-gray-50 px-1 py-1 space-y-0.5">
                    {allDayEvts.map(ev => {
                      const s = CATEGORY_STYLES[ev.category]
                      return (
                        <button
                          key={ev.id}
                          onClick={() => openEvent(ev)}
                          className={`w-full text-left text-[10px] font-semibold px-1.5 py-0.5 rounded border-l-2 truncate ${s.bg} ${s.text} ${s.border} hover:opacity-80`}
                        >
                          {ev.title}
                        </button>
                      )
                    })}
                  </div>
                )}

                {/* Timed events */}
                <div
                  className="relative cursor-pointer"
                  style={{ height: totalHeight }}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect()
                    const y = e.clientY - rect.top
                    const hour = Math.floor(y / HOUR_HEIGHT) + DAY_START_HOUR
                    openNew(hour)
                  }}
                >
                  {/* Grid lines */}
                  {timeHours.map(h => (
                    <div
                      key={h}
                      className="absolute w-full border-t border-gray-100"
                      style={{ top: (h - DAY_START_HOUR) * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                    />
                  ))}

                  {timedEvts.map(ev => {
                    const top = getTopOffset(ev.start)
                    const height = Math.max(getDurationMinutes(ev.start, ev.end), 30)
                    const s = CATEGORY_STYLES[ev.category]
                    return (
                      <button
                        key={ev.id}
                        onClick={(e) => { e.stopPropagation(); openEvent(ev) }}
                        className={`absolute inset-x-0.5 rounded-md text-left overflow-hidden px-1.5 py-1 z-10 border-l-2 hover:opacity-90 hover:shadow-sm transition-all
                          ${s.bg} ${s.text} ${s.border}`}
                        style={{ top: top + 1, height: height - 2 }}
                      >
                        <p className="text-[10px] font-semibold leading-tight truncate">{ev.title}</p>
                        {height > 35 && (
                          <p className="text-[9px] opacity-60 leading-tight">
                            {formatDate(parseISO(ev.start), 'H:mm')}
                          </p>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <EventModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        event={selectedEvent}
        defaultDate={currentDate}
        defaultHour={newEventHour}
      />
    </div>
  )
}
