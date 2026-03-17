import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useStore } from '../store/useStore'
import {
  getWeekDays, formatDate, addWeeks, subWeeks, isToday, isSameDay,
  getEventsForDay,
} from '../utils/dateUtils'
import { CATEGORY_STYLES } from '../utils/eventUtils'
import Avatar from '../components/ui/Avatar'
import EventModal from '../components/modals/EventModal'
import { CalendarEvent } from '../types'
import { parseISO, format } from 'date-fns'

export default function TeamWeekPage() {
  const { currentUser, events, users } = useStore()
  const [currentDate, setCurrentDate] = useState(new Date('2026-03-17'))
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [newDate, setNewDate] = useState<Date>(new Date('2026-03-17'))

  if (!currentUser) return null

  const days = getWeekDays(currentDate)
  const DAY_LABELS = ['日', '月', '火', '水', '木', '金', '土']

  const openEvent = (e: CalendarEvent) => { setSelectedEvent(e); setModalOpen(true) }
  const openNew = (date: Date) => { setSelectedEvent(null); setNewDate(date); setModalOpen(true) }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-3">
        <button onClick={() => setCurrentDate(new Date('2026-03-17'))} className="px-3 py-1.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          今週
        </button>
        <div className="flex items-center gap-1">
          <button onClick={() => setCurrentDate(subWeeks(currentDate, 1))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => setCurrentDate(addWeeks(currentDate, 1))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>
        <h2 className="text-lg font-bold text-gray-900 flex-1">
          {formatDate(days[0], 'yyyy年M月d日')} – {formatDate(days[6], 'M月d日')}
        </h2>
        <button
          onClick={() => openNew(currentDate)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus size={16} /> 予定を追加
        </button>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="min-w-full border-collapse">
          <thead className="sticky top-0 z-10 bg-white">
            <tr>
              <th className="w-40 min-w-40 border-b border-r border-gray-200 px-4 py-3 text-left">
                <span className="text-xs text-gray-400 font-semibold uppercase tracking-wide">メンバー</span>
              </th>
              {days.map((day, i) => {
                const today = isToday(day)
                const isSun = i === 0
                const isSat = i === 6
                return (
                  <th
                    key={day.toISOString()}
                    className={`border-b border-r border-gray-200 px-2 py-3 text-center
                      ${today ? 'bg-indigo-50' : ''}`}
                    style={{ minWidth: 120 }}
                  >
                    <p className={`text-xs font-semibold uppercase tracking-wide
                      ${isSun ? 'text-rose-400' : isSat ? 'text-blue-400' : 'text-gray-400'}`}>
                      {DAY_LABELS[i]}
                    </p>
                    <p className={`text-base font-bold mt-0.5
                      ${today ? 'text-indigo-600' : 'text-gray-700'}`}>
                      {formatDate(day, 'd')}
                    </p>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {users.map((user, userIdx) => (
              <tr key={user.id} className={userIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                {/* Member cell */}
                <td className="border-b border-r border-gray-200 px-4 py-2">
                  <Avatar user={user} size="sm" showName />
                  <p className="text-xs text-gray-400 mt-0.5 pl-10">{user.title}</p>
                </td>

                {/* Day cells */}
                {days.map((day, dayIdx) => {
                  const dayEvents = getEventsForDay(
                    events.filter(e => e.participants.includes(user.id)),
                    day
                  )
                  const today = isToday(day)

                  return (
                    <td
                      key={day.toISOString()}
                      className={`border-b border-r border-gray-200 px-1.5 py-1.5 align-top cursor-pointer hover:bg-indigo-50/30 transition-colors
                        ${today ? 'bg-indigo-50/50' : ''}`}
                      style={{ minWidth: 120, maxWidth: 160, height: 72 }}
                      onClick={() => openNew(day)}
                    >
                      {dayEvents.length === 0 && (
                        <div className="h-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                          <span className="text-[10px] text-indigo-400">+ 追加</span>
                        </div>
                      )}
                      <div className="space-y-0.5" onClick={e => e.stopPropagation()}>
                        {dayEvents.slice(0, 3).map(ev => {
                          const s = CATEGORY_STYLES[ev.category]
                          return (
                            <button
                              key={ev.id}
                              onClick={() => openEvent(ev)}
                              className={`w-full text-left rounded px-1.5 py-0.5 text-[10px] font-medium truncate border-l-2 hover:opacity-80 transition-opacity
                                ${s.bg} ${s.text} ${s.border}`}
                            >
                              {!ev.allDay && (
                                <span className="opacity-60 mr-1">{format(parseISO(ev.start), 'H:mm')}</span>
                              )}
                              {ev.title}
                            </button>
                          )
                        })}
                        {dayEvents.length > 3 && (
                          <p className="text-[10px] text-indigo-500 font-medium px-1.5">+{dayEvents.length - 3}</p>
                        )}
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <EventModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        event={selectedEvent}
        defaultDate={newDate}
      />
    </div>
  )
}
