import { useState } from 'react'
import { parseISO } from 'date-fns'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useStore } from '../store/useStore'
import {
  formatDate, addMonths, subMonths, addWeeks, subWeeks, addDays, subDays,
  getWeekDays, toDateString,
} from '../utils/dateUtils'
import MonthView from '../components/calendar/MonthView'
import WeekView from '../components/calendar/WeekView'
import DayView from '../components/calendar/DayView'
import EventModal from '../components/modals/EventModal'
import { CalendarEvent } from '../types'

type View = 'month' | 'week' | 'day'

export default function MyCalendarPage() {
  const { currentUser, events, users } = useStore()
  const [view, setView] = useState<View>('month')
  const [currentDate, setCurrentDate] = useState(new Date('2026-03-17'))
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [newEventDate, setNewEventDate] = useState<Date>(new Date('2026-03-17'))
  const [newEventHour, setNewEventHour] = useState(10)

  if (!currentUser) return null

  // Events visible to current user
  const myEvents = events.filter(e => {
    if (e.participants.includes(currentUser.id)) return true
    if (e.visibility === 'public' || e.visibility === 'team') return true
    return false
  })

  const navigate = (dir: 1 | -1) => {
    if (view === 'month') setCurrentDate(dir === 1 ? addMonths(currentDate, 1) : subMonths(currentDate, 1))
    else if (view === 'week') setCurrentDate(dir === 1 ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1))
    else setCurrentDate(dir === 1 ? addDays(currentDate, 1) : subDays(currentDate, 1))
  }

  const goToday = () => setCurrentDate(new Date('2026-03-17'))

  const titleLabel = () => {
    if (view === 'month') return formatDate(currentDate, 'yyyy年M月')
    if (view === 'week') {
      const days = getWeekDays(currentDate)
      return `${formatDate(days[0], 'M/d')} – ${formatDate(days[6], 'M/d')}`
    }
    return formatDate(currentDate, 'yyyy年M月d日（E）')
  }

  const openEvent = (event: CalendarEvent) => { setSelectedEvent(event); setModalOpen(true) }
  const openNewOnDay = (date: Date) => { setNewEventDate(date); setSelectedEvent(null); setNewEventHour(9); setModalOpen(true) }
  const openNewOnSlot = (date: Date, hour: number) => { setNewEventDate(date); setSelectedEvent(null); setNewEventHour(hour); setModalOpen(true) }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-3">
        <button onClick={goToday} className="px-3 py-1.5 text-sm font-medium text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          今日
        </button>
        <div className="flex items-center gap-1">
          <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronLeft size={18} />
          </button>
          <button onClick={() => navigate(1)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>
        <h2 className="text-lg font-bold text-gray-900 flex-1">{titleLabel()}</h2>

        {/* View switcher */}
        <div className="flex bg-gray-100 rounded-lg p-0.5">
          {(['month', 'week', 'day'] as View[]).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                view === v ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {v === 'month' ? '月' : v === 'week' ? '週' : '日'}
            </button>
          ))}
        </div>

        <button
          onClick={() => openNewOnDay(currentDate)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus size={16} /> 追加
        </button>
      </div>

      {/* Calendar */}
      <div className="flex-1 overflow-hidden">
        {view === 'month' && (
          <MonthView
            currentDate={currentDate}
            events={myEvents}
            users={users}
            currentUserId={currentUser.id}
            onDayClick={date => { setCurrentDate(date); setView('day') }}
            onEventClick={openEvent}
            onNewEvent={openNewOnDay}
          />
        )}
        {view === 'week' && (
          <WeekView
            currentDate={currentDate}
            events={myEvents}
            onEventClick={openEvent}
            onSlotClick={(date, hour) => openNewOnSlot(date, hour)}
          />
        )}
        {view === 'day' && (
          <DayView
            currentDate={currentDate}
            events={myEvents}
            onEventClick={openEvent}
            onSlotClick={h => openNewOnSlot(currentDate, h)}
          />
        )}
      </div>

      <EventModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        event={selectedEvent}
        defaultDate={newEventDate}
        defaultHour={newEventHour}
      />
    </div>
  )
}
