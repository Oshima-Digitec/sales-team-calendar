import { useState, useEffect, useRef } from 'react'
import { X, MapPin, AlignLeft, Users, Lock, Repeat, Trash2, Calendar } from 'lucide-react'
import { CalendarEvent, EventCategory, EventVisibility, RecurrenceType } from '../../types'
import { useStore } from '../../store/useStore'
import { format, parseISO } from 'date-fns'
import { CATEGORIES, CATEGORY_STYLES, VISIBILITY_LABELS } from '../../utils/eventUtils'

interface Props {
  open: boolean
  onClose: () => void
  event?: CalendarEvent | null          // null = new
  defaultDate?: Date
  defaultHour?: number
}

const emptyForm = (): Partial<CalendarEvent> => ({
  title: '',
  category: '外出訪問',
  allDay: false,
  visibility: 'public',
  recurrence: 'none',
  participants: [],
  description: '',
  location: '',
})

export default function EventModal({ open, onClose, event, defaultDate, defaultHour = 10 }: Props) {
  const { currentUser, users, addEvent, updateEvent, deleteEvent } = useStore()
  const [form, setForm] = useState<Partial<CalendarEvent>>(emptyForm())
  const [confirmDelete, setConfirmDelete] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    if (event) {
      setForm({ ...event })
    } else {
      const base = defaultDate ?? new Date()
      const dateStr = format(base, 'yyyy-MM-dd')
      setForm({
        ...emptyForm(),
        start: `${dateStr}T${String(defaultHour).padStart(2, '0')}:00`,
        end:   `${dateStr}T${String(defaultHour + 1).padStart(2, '0')}:00`,
        participants: currentUser ? [currentUser.id] : [],
        createdBy: currentUser?.id ?? '',
      })
    }
    setConfirmDelete(false)
    setTimeout(() => titleRef.current?.focus(), 50)
  }, [open, event, defaultDate, defaultHour, currentUser])

  if (!open || !currentUser) return null

  const isOwner = !event || event.createdBy === currentUser.id || currentUser.role === 'manager'

  const set = (patch: Partial<CalendarEvent>) => setForm(prev => ({ ...prev, ...patch }))

  const toggleParticipant = (uid: string) => {
    const current = form.participants ?? []
    if (uid === currentUser.id) return // can't remove yourself
    set({ participants: current.includes(uid) ? current.filter(id => id !== uid) : [...current, uid] })
  }

  const handleSave = () => {
    if (!form.title?.trim()) { titleRef.current?.focus(); return }
    const payload = {
      title: form.title!,
      start: form.start!,
      end: form.end!,
      allDay: form.allDay ?? false,
      category: form.category as EventCategory,
      description: form.description,
      location: form.location,
      participants: form.participants ?? [currentUser.id],
      visibility: form.visibility as EventVisibility,
      createdBy: form.createdBy ?? currentUser.id,
      recurrence: form.recurrence as RecurrenceType,
    }
    if (event) {
      updateEvent(event.id, payload)
    } else {
      addEvent(payload)
    }
    onClose()
  }

  const handleDelete = () => {
    if (!event) return
    if (confirmDelete) {
      deleteEvent(event.id)
      onClose()
    } else {
      setConfirmDelete(true)
    }
  }

  const startDate = form.start?.slice(0, 10) ?? ''
  const startTime = form.start?.slice(11, 16) ?? ''
  const endDate   = form.end?.slice(0, 10) ?? ''
  const endTime   = form.end?.slice(11, 16) ?? ''

  const categoryStyle = form.category ? CATEGORY_STYLES[form.category as EventCategory] : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col">
        {/* Category color bar */}
        {categoryStyle && (
          <div className={`h-1 w-full ${categoryStyle.dot.replace('bg-', 'bg-')}`} />
        )}

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">
            {event ? '予定を編集' : '新しい予定'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Title */}
          <div>
            <input
              ref={titleRef}
              type="text"
              placeholder="タイトルを入力"
              value={form.title ?? ''}
              onChange={e => set({ title: e.target.value })}
              disabled={!isOwner}
              className="w-full text-lg font-semibold text-gray-800 placeholder-gray-300 border-0 border-b-2 border-gray-200 focus:border-indigo-500 focus:outline-none pb-2 transition-colors bg-transparent disabled:opacity-60"
            />
          </div>

          {/* Category */}
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map(cat => {
              const s = CATEGORY_STYLES[cat]
              const selected = form.category === cat
              return (
                <button
                  key={cat}
                  onClick={() => isOwner && set({ category: cat })}
                  disabled={!isOwner}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all border
                    ${selected ? `${s.bg} ${s.text} ${s.border}` : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}
                    disabled:cursor-not-allowed
                  `}
                >
                  {cat}
                </button>
              )
            })}
          </div>

          {/* All-day toggle */}
          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={form.allDay ?? false}
                onChange={e => isOwner && set({ allDay: e.target.checked })}
                disabled={!isOwner}
                className="sr-only"
              />
              <div className={`w-10 h-5 rounded-full transition-colors ${form.allDay ? 'bg-indigo-600' : 'bg-gray-200'}`} />
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.allDay ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-sm text-gray-600">終日</span>
          </label>

          {/* Date / Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">開始</label>
              <input
                type="date"
                value={startDate}
                onChange={e => set({ start: `${e.target.value}T${startTime || '09:00'}` })}
                disabled={!isOwner}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 focus:outline-none transition disabled:opacity-60"
              />
              {!form.allDay && (
                <input
                  type="time"
                  value={startTime}
                  onChange={e => set({ start: `${startDate}T${e.target.value}` })}
                  disabled={!isOwner}
                  className="mt-1.5 w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 focus:outline-none transition disabled:opacity-60"
                />
              )}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">終了</label>
              <input
                type="date"
                value={endDate}
                onChange={e => set({ end: `${e.target.value}T${endTime || '10:00'}` })}
                disabled={!isOwner}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 focus:outline-none transition disabled:opacity-60"
              />
              {!form.allDay && (
                <input
                  type="time"
                  value={endTime}
                  onChange={e => set({ end: `${endDate}T${e.target.value}` })}
                  disabled={!isOwner}
                  className="mt-1.5 w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 focus:outline-none transition disabled:opacity-60"
                />
              )}
            </div>
          </div>

          {/* Location */}
          <div className="flex items-start gap-3">
            <MapPin size={16} className="text-gray-400 mt-2.5 flex-shrink-0" />
            <input
              type="text"
              placeholder="場所を追加"
              value={form.location ?? ''}
              onChange={e => set({ location: e.target.value })}
              disabled={!isOwner}
              className="flex-1 text-sm text-gray-700 placeholder-gray-300 border-0 border-b border-gray-200 focus:border-indigo-400 focus:outline-none py-2 transition bg-transparent disabled:opacity-60"
            />
          </div>

          {/* Description */}
          <div className="flex items-start gap-3">
            <AlignLeft size={16} className="text-gray-400 mt-2.5 flex-shrink-0" />
            <textarea
              placeholder="メモを追加"
              value={form.description ?? ''}
              onChange={e => set({ description: e.target.value })}
              disabled={!isOwner}
              rows={2}
              className="flex-1 text-sm text-gray-700 placeholder-gray-300 border-0 border-b border-gray-200 focus:border-indigo-400 focus:outline-none py-2 transition resize-none bg-transparent disabled:opacity-60"
            />
          </div>

          {/* Participants */}
          <div className="flex items-start gap-3">
            <Users size={16} className="text-gray-400 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-xs text-gray-500 font-medium mb-2">参加者</p>
              <div className="flex flex-wrap gap-1.5">
                {users.map(u => {
                  const selected = (form.participants ?? []).includes(u.id)
                  const isMe = u.id === currentUser.id
                  return (
                    <button
                      key={u.id}
                      onClick={() => isOwner && toggleParticipant(u.id)}
                      disabled={!isOwner || isMe}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium border transition-all
                        ${selected
                          ? `${u.color.replace('bg-', 'bg-').replace('500', '100')} text-gray-700 border-transparent`
                          : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                        }
                        ${isMe ? 'opacity-80' : ''}
                        disabled:cursor-default
                      `}
                    >
                      <span className={`w-4 h-4 ${u.color} rounded-full text-white text-[9px] flex items-center justify-center font-bold flex-shrink-0`}>
                        {u.initials[0]}
                      </span>
                      {u.name.split(' ')[0]}
                      {selected && !isMe && isOwner && <span className="text-gray-400">×</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Visibility */}
          <div className="flex items-center gap-3">
            <Lock size={16} className="text-gray-400 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-xs text-gray-500 font-medium mb-1.5">公開設定</p>
              <div className="flex gap-2 flex-wrap">
                {(Object.entries(VISIBILITY_LABELS) as [EventVisibility, string][]).map(([val, label]) => (
                  <button
                    key={val}
                    onClick={() => isOwner && set({ visibility: val })}
                    disabled={!isOwner}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all
                      ${form.visibility === val
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                      }
                      disabled:cursor-not-allowed
                    `}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recurrence */}
          <div className="flex items-center gap-3">
            <Repeat size={16} className="text-gray-400 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-xs text-gray-500 font-medium mb-1.5">繰り返し</p>
              <select
                value={form.recurrence ?? 'none'}
                onChange={e => isOwner && set({ recurrence: e.target.value as RecurrenceType })}
                disabled={!isOwner}
                className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 focus:outline-none transition disabled:opacity-60 bg-white"
              >
                <option value="none">繰り返しなし</option>
                <option value="daily">毎日</option>
                <option value="weekly">毎週</option>
                <option value="monthly">毎月</option>
              </select>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-5 py-3 flex items-center justify-between bg-gray-50/50">
          <div>
            {event && isOwner && (
              <button
                onClick={handleDelete}
                className={`flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg transition-colors
                  ${confirmDelete ? 'bg-rose-600 text-white hover:bg-rose-700' : 'text-rose-500 hover:bg-rose-50'}`}
              >
                <Trash2 size={14} />
                {confirmDelete ? '本当に削除しますか？' : '削除'}
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium"
            >
              キャンセル
            </button>
            {isOwner && (
              <button
                onClick={handleSave}
                className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm"
              >
                {event ? '保存' : '追加'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
