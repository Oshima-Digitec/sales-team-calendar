import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatDate, addMonths, subMonths } from '../utils/dateUtils'
import MonthView from '../components/calendar/MonthView'
import EventModal from '../components/modals/EventModal'
import Avatar from '../components/ui/Avatar'
import { CalendarEvent } from '../types'

export default function MemberCalendarPage() {
  const { userId } = useParams<{ userId: string }>()
  const navigate = useNavigate()
  const { users, events, currentUser } = useStore()
  const [currentDate, setCurrentDate] = useState(new Date('2026-03-17'))
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)

  const member = users.find(u => u.id === userId)
  if (!member || !currentUser) return null

  const memberEvents = events.filter(e => {
    if (!e.participants.includes(member.id)) return false
    if (e.visibility === 'private' && e.createdBy !== currentUser.id) return false
    return true
  })

  const openEvent = (ev: CalendarEvent) => { setSelectedEvent(ev); setModalOpen(true) }

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-4">
        <button onClick={() => navigate('/members')} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <Avatar user={member} size="md" showName />
        <span className="text-gray-300">|</span>
        <div className="flex items-center gap-2">
          <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronLeft size={18} />
          </button>
          <h2 className="text-base font-bold text-gray-900 min-w-[100px] text-center">
            {formatDate(currentDate, 'yyyy年M月')}
          </h2>
          <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <MonthView
          currentDate={currentDate}
          events={memberEvents}
          users={users}
          currentUserId={currentUser.id}
          onDayClick={() => {}}
          onEventClick={openEvent}
          onNewEvent={() => {}}
        />
      </div>

      <EventModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        event={selectedEvent}
      />
    </div>
  )
}
