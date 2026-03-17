import { useState } from 'react'
import { BarChart3, Download } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatDate, getMonthGrid, isSameMonth } from '../utils/dateUtils'
import { parseISO, addMonths, subMonths } from 'date-fns'
import { CATEGORY_STYLES, CATEGORIES } from '../utils/eventUtils'
import { EventCategory } from '../types'
import Avatar from '../components/ui/Avatar'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function ReportPage() {
  const { currentUser, events, users } = useStore()
  const [currentDate, setCurrentDate] = useState(new Date('2026-03-01'))

  if (!currentUser || currentUser.role === 'user') return null

  const monthEvents = events.filter(e => isSameMonth(parseISO(e.start), currentDate))

  // Category breakdown
  const categoryCount: Record<EventCategory, number> = {
    '外出訪問': 0, '社内会議': 0, '在宅勤務': 0, '休暇': 0, '研修': 0, 'その他': 0,
  }
  monthEvents.forEach(e => { categoryCount[e.category]++ })
  const total = monthEvents.length

  // Per-member stats
  const memberStats = users.map(u => {
    const userEvents = monthEvents.filter(e => e.participants.includes(u.id))
    const byCategory: Record<EventCategory, number> = {
      '外出訪問': 0, '社内会議': 0, '在宅勤務': 0, '休暇': 0, '研修': 0, 'その他': 0,
    }
    userEvents.forEach(e => { byCategory[e.category]++ })
    return { user: u, total: userEvents.length, byCategory }
  }).sort((a, b) => b.total - a.total)

  const handleExportCsv = () => {
    const header = ['名前', '役職', ...CATEGORIES, '合計']
    const rows = memberStats.map(s => [
      s.user.name, s.user.title,
      ...CATEGORIES.map(c => s.byCategory[c]),
      s.total,
    ])
    const csv = [header, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `report_${formatDate(currentDate, 'yyyy-MM')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">月次レポート</h1>
          <p className="text-sm text-gray-500 mt-0.5">予定種別の集計・稼働状況</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm font-bold text-gray-800 min-w-[80px] text-center">
              {formatDate(currentDate, 'yyyy年M月')}
            </span>
            <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
              <ChevronRight size={18} />
            </button>
          </div>
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            <Download size={14} /> CSV出力
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Summary cards */}
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
          {CATEGORIES.map(cat => {
            const s = CATEGORY_STYLES[cat]
            const count = categoryCount[cat]
            const pct = total > 0 ? Math.round((count / total) * 100) : 0
            return (
              <div key={cat} className={`${s.bg} rounded-2xl p-4 text-center`}>
                <div className={`w-2 h-2 rounded-full ${s.dot} mx-auto mb-2`} />
                <p className={`text-2xl font-bold ${s.text}`}>{count}</p>
                <p className={`text-xs font-medium ${s.text} mt-0.5`}>{cat}</p>
                <p className="text-[10px] text-gray-400 mt-1">{pct}%</p>
              </div>
            )
          })}
        </div>

        {/* Bar chart (CSS) */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">カテゴリ別件数</h2>
          <div className="space-y-2.5">
            {CATEGORIES.map(cat => {
              const s = CATEGORY_STYLES[cat]
              const count = categoryCount[cat]
              const pct = total > 0 ? (count / total) * 100 : 0
              return (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-20 text-right flex-shrink-0">{cat}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${s.dot}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className={`text-xs font-bold ${s.text} w-8 flex-shrink-0`}>{count}</span>
                </div>
              )
            })}
          </div>
          <p className="text-xs text-gray-400 mt-3 text-right">合計 {total} 件</p>
        </div>

        {/* Member table */}
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-700">メンバー別集計</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-4 py-2 text-xs text-gray-400 font-semibold uppercase tracking-wide">名前</th>
                  {CATEGORIES.map(c => (
                    <th key={c} className="text-center px-2 py-2">
                      <div className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${CATEGORY_STYLES[c].bg} ${CATEGORY_STYLES[c].text} whitespace-nowrap`}>
                        {c}
                      </div>
                    </th>
                  ))}
                  <th className="text-center px-3 py-2 text-xs text-gray-400 font-semibold uppercase tracking-wide">合計</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {memberStats.map(({ user, byCategory, total: t }) => (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2.5">
                      <Avatar user={user} size="xs" showName />
                    </td>
                    {CATEGORIES.map(c => (
                      <td key={c} className="text-center px-2 py-2.5">
                        {byCategory[c] > 0 ? (
                          <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${CATEGORY_STYLES[c].bg} ${CATEGORY_STYLES[c].text}`}>
                            {byCategory[c]}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-200">—</span>
                        )}
                      </td>
                    ))}
                    <td className="text-center px-3 py-2.5 font-bold text-gray-800">{t}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
