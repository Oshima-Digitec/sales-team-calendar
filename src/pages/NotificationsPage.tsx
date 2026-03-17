import { Bell, BellOff, Check } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatDate } from '../utils/dateUtils'
import { parseISO } from 'date-fns'

const TYPE_ICONS: Record<string, string> = {
  event_change:  '📅',
  leave_request: '📋',
  leave_result:  '✅',
  event_invite:  '👥',
}

export default function NotificationsPage() {
  const { currentUser, notifications, markNotificationRead, markAllNotificationsRead } = useStore()
  if (!currentUser) return null

  const myNotifs = notifications
    .filter(n => n.userId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const unreadCount = myNotifs.filter(n => !n.read).length

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">通知</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-indigo-600 mt-0.5 font-medium">未読 {unreadCount} 件</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllNotificationsRead}
            className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-indigo-600 font-medium px-3 py-1.5 hover:bg-indigo-50 rounded-lg transition-colors"
          >
            <Check size={14} /> すべて既読
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {myNotifs.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <BellOff size={40} className="mx-auto mb-3 opacity-30" />
            <p>通知はありません</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {myNotifs.map(notif => (
              <button
                key={notif.id}
                onClick={() => markNotificationRead(notif.id)}
                className={`w-full text-left px-6 py-4 hover:bg-gray-50 transition-colors flex items-start gap-4
                  ${!notif.read ? 'bg-indigo-50/50' : ''}`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0
                  ${!notif.read ? 'bg-indigo-100' : 'bg-gray-100'}`}>
                  {TYPE_ICONS[notif.type] ?? '🔔'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm leading-relaxed ${!notif.read ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>
                    {notif.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {formatDate(parseISO(notif.createdAt), 'M月d日 H:mm')}
                  </p>
                </div>
                {!notif.read && (
                  <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2 flex-shrink-0" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
