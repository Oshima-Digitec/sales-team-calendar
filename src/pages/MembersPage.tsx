import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useStore } from '../store/useStore'
import Avatar from '../components/ui/Avatar'
import { getEventsForDay, formatDate } from '../utils/dateUtils'
import { CATEGORY_STYLES } from '../utils/eventUtils'

const TODAY = new Date('2026-03-17')

const ROLE_LABELS = { user: '営業担当', manager: '部長・マネージャー', admin: '管理者' }

export default function MembersPage() {
  const { users, events } = useStore()
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const filtered = users.filter(u =>
    u.name.includes(search) || u.email.includes(search) || u.title.includes(search)
  )

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-xl font-bold text-gray-900">メンバー</h1>
        <p className="text-sm text-gray-500 mt-0.5">営業部 {users.length} 名</p>
      </div>

      <div className="p-6">
        <div className="relative mb-4">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="名前・役職で検索"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full max-w-sm pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 focus:outline-none transition"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(user => {
            const todayEvents = getEventsForDay(
              events.filter(e => e.participants.includes(user.id)),
              TODAY
            )
            const status = todayEvents[0]

            return (
              <button
                key={user.id}
                onClick={() => navigate(`/members/${user.id}`)}
                className="bg-white rounded-2xl border border-gray-200 p-4 text-left hover:border-indigo-200 hover:shadow-md transition-all group"
              >
                <div className="flex items-center gap-3 mb-3">
                  <Avatar user={user} size="lg" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user.title}</p>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full mt-0.5 inline-block
                      ${user.role === 'manager' ? 'bg-indigo-100 text-indigo-700' : user.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                      {ROLE_LABELS[user.role]}
                    </span>
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-2.5">
                  <p className="text-[10px] text-gray-400 font-medium mb-1.5 uppercase tracking-wide">今日の予定</p>
                  {todayEvents.length === 0 ? (
                    <p className="text-xs text-gray-300">予定なし</p>
                  ) : (
                    <div className="space-y-1">
                      {todayEvents.slice(0, 2).map(e => {
                        const s = CATEGORY_STYLES[e.category]
                        return (
                          <div key={e.id} className={`flex items-center gap-1.5 px-2 py-1 rounded-lg ${s.bg}`}>
                            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${s.dot}`} />
                            <span className={`text-[11px] font-medium truncate ${s.text}`}>{e.title}</span>
                          </div>
                        )
                      })}
                      {todayEvents.length > 2 && (
                        <p className="text-[11px] text-indigo-400 pl-2">+{todayEvents.length - 2} 件</p>
                      )}
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
