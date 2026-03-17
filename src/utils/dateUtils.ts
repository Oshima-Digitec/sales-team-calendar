import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  parseISO,
  isWithinInterval,
  differenceInMinutes,
  getHours,
  getMinutes,
  isToday,
  startOfDay,
  endOfDay,
  isBefore,
  isAfter,
} from 'date-fns'
import { ja } from 'date-fns/locale'
import { CalendarEvent } from '../types'

export {
  format,
  isSameDay,
  isSameMonth,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  parseISO,
  isToday,
  startOfDay,
  endOfDay,
  differenceInMinutes,
  getHours,
  getMinutes,
  isBefore,
  isAfter,
}

export const formatDate = (date: Date, fmt: string) => format(date, fmt, { locale: ja })

export const getMonthGrid = (date: Date): Date[] => {
  const start = startOfWeek(startOfMonth(date), { weekStartsOn: 0 })
  const end = endOfWeek(endOfMonth(date), { weekStartsOn: 0 })
  return eachDayOfInterval({ start, end })
}

export const getWeekDays = (date: Date): Date[] => {
  const start = startOfWeek(date, { weekStartsOn: 0 })
  const end = endOfWeek(date, { weekStartsOn: 0 })
  return eachDayOfInterval({ start, end })
}

/** Filter events that occur on a given day (handles allDay spanning events) */
export const getEventsForDay = (events: CalendarEvent[], day: Date): CalendarEvent[] => {
  return events.filter(event => {
    const start = parseISO(event.start)
    const end = parseISO(event.end)
    if (event.allDay) {
      const dayStart = startOfDay(day)
      const dayEnd = endOfDay(day)
      return !isAfter(start, dayEnd) && !isBefore(endOfDay(parseISO(event.end.split('T')[0])), startOfDay(day))
    }
    return isSameDay(start, day) || (isWithinInterval(day, { start: startOfDay(start), end: endOfDay(end) }) && !isSameDay(start, end))
  })
}

/** Events strictly starting on a given day (for month view chips) */
export const getEventsStartingOnDay = (events: CalendarEvent[], day: Date): CalendarEvent[] => {
  return events.filter(event => isSameDay(parseISO(event.start), day))
}

/** Position in minutes from start of business day (8:00) */
export const getTopOffset = (isoString: string, dayStart = 8): number => {
  const date = parseISO(isoString)
  const hours = getHours(date)
  const minutes = getMinutes(date)
  return (hours - dayStart) * 60 + minutes
}

/** Duration in minutes */
export const getDurationMinutes = (start: string, end: string): number => {
  return differenceInMinutes(parseISO(end), parseISO(start))
}

export const HOUR_HEIGHT = 60 // px per hour
export const DAY_START_HOUR = 8
export const DAY_END_HOUR = 20
export const TOTAL_HOURS = DAY_END_HOUR - DAY_START_HOUR

export const timeHours = Array.from({ length: TOTAL_HOURS }, (_, i) => DAY_START_HOUR + i)

export const toDateString = (date: Date): string => format(date, 'yyyy-MM-dd')

export const todayString = (): string => format(new Date(), 'yyyy-MM-dd')
