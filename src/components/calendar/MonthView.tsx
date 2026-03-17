import { parseISO, isSameDay } from 'date-fns'
import { CalendarEvent, User } from '../../types'
import { getMonthGrid, formatDate, isSameMonth, isToday, getEventsStartingOnDay } from '../../utils/dateUtils'
import { CATEGORY_STYLES } from '../../utils/eventUtils'

const DAY_LABELS = ['日', '月', '火', '水', '木', '金', '土']

interface Props {
  currentDate: Date
  events: CalendarEvent[]
  users: User[]
  currentUserId: string
  onDayClick: (date: Date) => void
  onEventClick: (event: CalendarEvent) => void
  onNewEvent: (date: Date) => void
}

export default function MonthView({ currentDate, events, onDayClick, onEventClick, onNewEvent }: Props) {
  const days = getMonthGrid(currentDate)

  return (
    <div className="flex flex-col h-full">
      {/* Day headers */}
      <div className="grid grid-cols-7 border-b border-gray-200">
        {DAY_LABELS.map((d, i) => (
          <div
            key={d}
            className={`py-2 text-center text-xs font-semibold uppercase tracking-wide
              ${i === 0 ? 'text-rose-500' : i === 6 ? 'text-blue-500' : 'text-gray-500'}
            `}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 flex-1 divide-x divide-gray-100">
        {days.map((day, idx) => {
          const dayEvents = getEventsStartingOnDay(events, day)
          const isCurrentMonth = isSameMonth(day, currentDate)
          const today = isToday(day)
          const isSun = idx % 7 === 0
          const isSat = idx % 7 === 6
          const showMore = dayEvents.length > 3

          return (
            <div
              key={day.toISOString()}
              className={`
                relative min-h-[100px] p-1.5 border-b border-gray-100 transition-colors
                ${isCurrentMonth ? 'bg-white hover:bg-slate-50' : 'bg-gray-50/60'}
                ${isSun ? 'border-l-0' : ''}
                cursor-pointer group
              `}
              onClick={() => onDayClick(day)}
            >
              {/* Date number */}
              <div className="flex items-center justify-between mb-1">
                <button
                  onClick={(e) => { e.stopPropagation(); onDayClick(day) }}
                  className={`
                    w-7 h-7 text-sm font-medium rounded-full flex items-center justify-center
                    transition-colors
                    ${today ? 'bg-indigo-600 text-white font-bold' : ''}
                    ${!today && isSun ? 'text-rose-500' : ''}
                    ${!today && isSat ? 'text-blue-500' : ''}
                    ${!today && !isSun && !isSat && isCurrentMonth ? 'text-gray-700 hover:bg-gray-100' : ''}
                    ${!isCurrentMonth ? 'text-gray-300' : ''}
                  `}
                >
                  {formatDate(day, 'd')}
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onNewEvent(day) }}
                  className="opacity-0 group-hover:opacity-100 w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 text-xs flex items-center justify-center hover:bg-indigo-200 transition-all"
                  title="予定を追加"
                >
                  +
                </button>
              </div>

              {/* Events */}
              <div className="space-y-0.5">
                {dayEvents.slice(0, 3).map(event => {
                  const style = CATEGORY_STYLES[event.category]
                  return (
                    <button
                      key={event.id}
                      onClick={(e) => { e.stopPropagation(); onEventClick(event) }}
                      className={`
                        w-full text-left text-[11px] font-medium px-1.5 py-0.5 rounded truncate
                        ${style.bg} ${style.text} hover:opacity-80 transition-opacity
                        ${event.allDay ? 'border-l-2 ' + style.border : ''}
                      `}
                    >
                      {!event.allDay && (
                        <span className="text-[10px] opacity-70 mr-1">
                          {formatDate(parseISO(event.start), 'H:mm')}
                        </span>
                      )}
                      {event.title}
                    </button>
                  )
                })}
                {showMore && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onDayClick(day) }}
                    className="w-full text-left text-[11px] text-indigo-600 font-medium px-1.5 py-0.5 hover:underline"
                  >
                    +{dayEvents.length - 3} 件
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
