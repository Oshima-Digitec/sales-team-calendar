import { CheckCircle, XCircle, Clock, User } from 'lucide-react'
import { useStore } from '../store/useStore'
import { formatDate } from '../utils/dateUtils'
import { parseISO } from 'date-fns'
import Avatar from '../components/ui/Avatar'

const STATUS_CONFIG = {
  pending:  { label: '未処理', bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200'   },
  approved: { label: '承認済', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  rejected: { label: '却下済', bg: 'bg-rose-50',    text: 'text-rose-700',    border: 'border-rose-200'    },
}

export default function LeaveApprovalPage() {
  const { currentUser, leaveRequests, approveLeaveRequest, rejectLeaveRequest, users } = useStore()
  if (!currentUser || currentUser.role === 'user') return null

  const pending  = leaveRequests.filter(r => r.status === 'pending').sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  const handled  = leaveRequests.filter(r => r.status !== 'pending').sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const getUser = (id: string) => users.find(u => u.id === id)

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-xl font-bold text-gray-900">休暇承認</h1>
        {pending.length > 0 && (
          <p className="text-sm text-amber-600 mt-0.5 font-medium">未処理 {pending.length} 件があります</p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Pending */}
        {pending.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-2">
              <Clock size={14} className="text-amber-500" /> 未処理 ({pending.length})
            </h2>
            <div className="space-y-3">
              {pending.map(req => {
                const user = getUser(req.userId)
                if (!user) return null
                return (
                  <div key={req.id} className="bg-white rounded-2xl border border-amber-200 p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      <Avatar user={user} size="md" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-gray-800">{user.name}</span>
                          <span className="text-xs bg-amber-100 text-amber-700 font-semibold px-2 py-0.5 rounded-full">
                            {req.type}
                          </span>
                        </div>
                        <p className="text-base font-semibold text-gray-700 mt-1">
                          {req.startDate === req.endDate
                            ? formatDate(parseISO(req.startDate), 'M月d日（E）')
                            : `${formatDate(parseISO(req.startDate), 'M月d日')} – ${formatDate(parseISO(req.endDate), 'M月d日（E）')}`
                          }
                        </p>
                        {req.reason && <p className="text-sm text-gray-500 mt-0.5">{req.reason}</p>}
                        <p className="text-xs text-gray-400 mt-1">{formatDate(parseISO(req.createdAt), 'M/d H:mm')} 申請</p>
                      </div>
                    </div>
                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={() => rejectLeaveRequest(req.id)}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 text-sm text-rose-600 border border-rose-200 rounded-xl hover:bg-rose-50 transition-colors font-medium"
                      >
                        <XCircle size={15} /> 却下
                      </button>
                      <button
                        onClick={() => approveLeaveRequest(req.id)}
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 text-sm bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-semibold shadow-sm"
                      >
                        <CheckCircle size={15} /> 承認
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Handled */}
        {handled.length > 0 && (
          <section>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">処理済み</h2>
            <div className="space-y-2">
              {handled.map(req => {
                const user = getUser(req.userId)
                if (!user) return null
                const cfg = STATUS_CONFIG[req.status]
                return (
                  <div key={req.id} className={`bg-white rounded-xl border ${cfg.border} px-4 py-3 flex items-center gap-3`}>
                    <Avatar user={user} size="sm" />
                    <div className="flex-1">
                      <span className="text-sm font-medium text-gray-700">{user.name}</span>
                      <span className={`ml-2 text-xs font-semibold px-1.5 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>{req.type}</span>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {req.startDate === req.endDate
                          ? formatDate(parseISO(req.startDate), 'M月d日')
                          : `${formatDate(parseISO(req.startDate), 'M月d日')} – ${formatDate(parseISO(req.endDate), 'M月d日')}`
                        }
                      </p>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${cfg.bg} ${cfg.text}`}>
                      {cfg.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {pending.length === 0 && handled.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <CheckCircle size={40} className="mx-auto mb-3 opacity-30" />
            <p>申請はありません</p>
          </div>
        )}
      </div>
    </div>
  )
}
