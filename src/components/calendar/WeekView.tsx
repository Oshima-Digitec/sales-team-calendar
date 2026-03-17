import { parseISO } from 'date-fns'
import { CalendarEvent } from '../../types'
import {
  getWeekDays, formatDate, isToday, isSameDay,
  getTopOffset, getDurationMinutes,
  HOUR_HEIGHT, DAY_START_HOUR, timeHours,
  getEventsForDay,
} from '../../utils/dateUtils'
import { CATEGORY_STYLES } from '../../utils/eventUtils'

interface Props {
  currentDate: Date
  events: CalendarEvent[]
  onEventClick: (event: CalendarEvent) => void
  onSlotClick: (date: Date, hour: number) => void
}

function positionEvents(events: CalendarEvent[]): Array<CalendarEvent & { col: number; cols: number }> {
  const sorted = [...events].sort((a, b) =>
    parseISO(a.start).getTime() - parseISO(b.start).getTime()
  )
  const result: Array<CalendarEvent & { col: number; cols: number }> = []
  const columns: Array<{ end: number }[]> = []

  for (const event of sorted) {
    const startMin = getTopOffset(event.start)
    const endMin = startMin + Math.max(getDurationMinutes(event.start, event.end), 30)
    let placed = false

    for (let c = 0; c < columns.length; c++) {
      const colEnd = columns[c][columns[c].length - 1]?.end ?? 0
      if (startMin >= colEnd) {
        columns[c].push({ end: endMin })
        result.push({ ...event, col: c, cols: 1 })
        placed = true
        break
      }
    }
    if (!placed) {
      columns.push([{ end: endMin }])
      result.push({ ...event, col: columns.length - 1, cols: 1 })
    }
  }

  const totalCols = columns.length || 1
  return result.map(e => ({ ...e, cols: totalCols }))
}

export default function WeekView({ currentDate, events, onEventClick, onSlotClick }: Props) {
  const days = getWeekDays(currentDate)
  const totalHeight = timeHours.length * HOUR_HEIGHT

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Day headers */}
      <div className="flex border-b border-gray-200 bg-white z-10">
        <div className="w-14 flex-shrink-0" />
        {days.map((day, i) => {
          const isSun = i === 0
          const isSat = i === 6
          const today = isToday(day)
          return (
            <div key={day.toISOString()} className="flex-1 py-2 text-center border-l border-gray-100">
              <p className={`text-xs font-medium uppercase tracking-wide mb-1
                ${isSun ? 'text-rose-400' : isSat ? 'text-blue-400' : 'text-gray-400'}`}>
                {formatDate(day, 'E')}
              </p>
              <div className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center text-sm font-semibold
                ${today ? 'bg-indigo-600 text-white' : 'text-gray-800'}`}>
                {formatDate(day, 'd')}
              </div>
            </div>
          )
        })}
      </div>

      {/* Scrollable grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex" style={{ height: totalHeight }}>
          {/* Time gutter */}
          <div className="w-14 flex-shrink-0 relative">
            {timeHours.map(h => (
              <div key={h} className="absolute w-full" style={{ top: (h - DAY_START_HOUR) * HOUR_HEIGHT }}>
                <span className="text-[11px] text-gray-400 font-medium absolute -top-2.5 right-2">
                  {h}:00
                </span>
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((day, dayIdx) => {
            const dayEvents = getEventsForDay(events, day).filter(e => !e.allDay)
            const allDayEvents = getEventsForDay(events, day).filter(e => e.allDay)
            const positioned = positionEvents(dayEvents)

            return (
              <div key={day.toISOString()} className="flex-1 relative border-l border-gray-100">
                {/* Hour lines */}
                {timeHours.map(h => (
                  <div
                    key={h}
                    className="absolute w-full border-t border-gray-100 cursor-pointer hover:bg-indigo-50/30 transition-colors"
                    style={{ top: (h - DAY_START_HOUR) * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                    onClick={() => onSlotClick(day, h)}
                  />
                ))}

                {/* All-day events strip */}
                {allDayEvents.length > 0 && (
                  <div className="absolute top-0 left-0 right-0 z-10 space-y-0.5 p-0.5">
                    {allDayEvents.map(event => {
                      const style = CATEGORY_STYLES[event.category]
                      return (
                        <button
                          key={event.id}
                          onClick={() => onEventClick(event)}
                          className={`w-full text-left text-[11px] font-semibold px-2 py-0.5 rounded ${style.bg} ${style.text} border-l-2 ${style.border} truncate hover:opacity-80 transition-opacity`}
                        >
                          {event.title}
                        </button>
                      )
                    })}
                  </div>
                )}

                {/* Timed events */}
                {positioned.map(event => {
                  const top = getTopOffset(event.start)
                  const height = Math.max(getDurationMinutes(event.start, event.end), 30)
                  const style = CATEGORY_STYLES[event.category]
                  const width = `${100 / event.cols}%`
                  const left = `${(100 / event.cols) * event.col}%`

                  return (
                    <button
                      key={event.id}
                      onClick={() => onEventClick(event)}
                      className={`absolute z-10 rounded-md text-left overflow-hidden px-2 py-1 shadow-sm border-l-[3px] hover:opacity-90 transition-opacity
                        ${style.bg} ${style.text} ${style.border}`}
                      style={{ top, height, width, left, marginLeft: event.col > 0 ? '1px' : 0 }}
                    >
                      <p className="text-[11px] font-semibold leading-tight truncate">{event.title}</p>
                      {height > 40 && (
                        <p className="text-[10px] opacity-70 leading-tight">
                          {formatDate(parseISO(event.start), 'H:mm')} – {formatDate(parseISO(event.end), 'H:mm')}
                        </p>
                      )}
                      {height > 60 && event.location && (
                        <p className="text-[10px] opacity-60 leading-tight truncate">{event.location}</p>
                      )}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
