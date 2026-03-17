import { parseISO } from 'date-fns'
import { CalendarEvent } from '../../types'
import {
  formatDate, isToday,
  getTopOffset, getDurationMinutes,
  HOUR_HEIGHT, DAY_START_HOUR, timeHours,
  getEventsForDay,
} from '../../utils/dateUtils'
import { CATEGORY_STYLES } from '../../utils/eventUtils'

interface Props {
  currentDate: Date
  events: CalendarEvent[]
  onEventClick: (event: CalendarEvent) => void
  onSlotClick: (hour: number) => void
}

export default function DayView({ currentDate, events, onEventClick, onSlotClick }: Props) {
  const dayEvents = getEventsForDay(events, currentDate).filter(e => !e.allDay)
  const allDayEvents = getEventsForDay(events, currentDate).filter(e => e.allDay)
  const today = isToday(currentDate)
  const totalHeight = timeHours.length * HOUR_HEIGHT

  // Simple overlap layout
  type PositionedEvent = CalendarEvent & { col: number; cols: number }
  const positioned: PositionedEvent[] = []
  const columns: number[] = []

  const sorted = [...dayEvents].sort((a, b) => parseISO(a.start).getTime() - parseISO(b.start).getTime())
  for (const event of sorted) {
    const startMin = getTopOffset(event.start)
    const endMin = startMin + Math.max(getDurationMinutes(event.start, event.end), 30)
    let col = 0
    while (columns[col] !== undefined && columns[col] > startMin) col++
    columns[col] = endMin
    positioned.push({ ...event, col, cols: 1 })
  }
  const maxCols = columns.length || 1
  const final = positioned.map(e => ({ ...e, cols: maxCols }))

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center border-b border-gray-200 px-4 py-3 bg-white">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold mr-3
          ${today ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700'}`}>
          {formatDate(currentDate, 'd')}
        </div>
        <div>
          <p className="text-base font-semibold text-gray-800">
            {formatDate(currentDate, 'yyyy年M月d日')}
          </p>
          <p className="text-sm text-gray-500">{formatDate(currentDate, 'EEEE', )}</p>
        </div>
      </div>

      {/* All-day */}
      {allDayEvents.length > 0 && (
        <div className="border-b border-gray-200 px-4 py-2 bg-gray-50 space-y-1">
          <p className="text-xs text-gray-400 font-medium mb-1">終日</p>
          {allDayEvents.map(event => {
            const style = CATEGORY_STYLES[event.category]
            return (
              <button
                key={event.id}
                onClick={() => onEventClick(event)}
                className={`w-full text-left text-sm font-medium px-3 py-1.5 rounded-lg ${style.bg} ${style.text} border-l-4 ${style.border} hover:opacity-80 transition-opacity`}
              >
                {event.title}
              </button>
            )
          })}
        </div>
      )}

      {/* Scrollable grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex" style={{ height: totalHeight }}>
          {/* Time gutter */}
          <div className="w-14 flex-shrink-0 relative">
            {timeHours.map(h => (
              <div key={h} className="absolute w-full" style={{ top: (h - DAY_START_HOUR) * HOUR_HEIGHT }}>
                <span className="text-[11px] text-gray-400 font-medium absolute -top-2.5 right-2">{h}:00</span>
              </div>
            ))}
          </div>

          {/* Events column */}
          <div className="flex-1 relative border-l border-gray-100">
            {timeHours.map(h => (
              <div
                key={h}
                className="absolute w-full border-t border-gray-100 cursor-pointer hover:bg-indigo-50/20 transition-colors"
                style={{ top: (h - DAY_START_HOUR) * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                onClick={() => onSlotClick(h)}
              />
            ))}
            {final.map(event => {
              const top = getTopOffset(event.start)
              const height = Math.max(getDurationMinutes(event.start, event.end), 45)
              const style = CATEGORY_STYLES[event.category]
              const width = `${100 / event.cols}%`
              const left = `${(100 / event.cols) * event.col}%`

              return (
                <button
                  key={event.id}
                  onClick={() => onEventClick(event)}
                  className={`absolute z-10 rounded-lg text-left overflow-hidden px-3 py-2 shadow-sm border-l-4 hover:opacity-90 hover:shadow-md transition-all
                    ${style.bg} ${style.text} ${style.border}`}
                  style={{ top: top + 1, height: height - 2, width, left }}
                >
                  <p className="text-sm font-semibold leading-tight truncate">{event.title}</p>
                  <p className="text-xs opacity-70 mt-0.5">
                    {formatDate(parseISO(event.start), 'H:mm')} – {formatDate(parseISO(event.end), 'H:mm')}
                  </p>
                  {height > 70 && event.location && (
                    <p className="text-xs opacity-60 mt-0.5 truncate">📍 {event.location}</p>
                  )}
                  {height > 90 && event.description && (
                    <p className="text-xs opacity-60 mt-1 line-clamp-2">{event.description}</p>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
