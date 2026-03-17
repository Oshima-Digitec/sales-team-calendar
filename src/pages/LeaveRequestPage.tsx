import { useState } from 'react'
import { CheckCircle, Clock, XCircle, Plus, X } from 'lucide-react'
import { useStore } from '../store/useStore'
import { LeaveType } from '../types'
import { formatDate } from '../utils/dateUtils'
import { parseISO } from 'date-fns'

const STATUS_CONFIG = {
  pending:  { label: '申請中', icon: Clock,        bg: 'bg-amber-50',   text: 'text-amber-700',  border: 'border-amber-200'  },
  approved: { label: '承認済', icon: CheckCircle,  bg: 'bg-emerald-50', text: 'text-emerald-700',border: 'border-emerald-200'},
  rejected: { label: '却下',   icon: XCircle,      bg: 'bg-rose-50',    text: 'text-rose-700',   border: 'border-rose-200'   },
}

const LEAVE_TYPES: LeaveType[] = ['有給休暇', '特別休暇', '代休']

export default function LeaveRequestPage() {
  const { currentUser, leaveRequests, submitLeaveRequest } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    type: '有給休暇' as LeaveType,
    startDate: '',
    endDate: '',
    reason: '',
  })
  const [submitted, setSubmitted] = useState(false)

  if (!currentUser) return null

  const myRequests = leaveRequests
    .filter(r => r.userId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.startDate || !form.endDate) return
    submitLeaveRequest({
      userId: currentUser.id,
      type: form.type,
      startDate: form.startDate,
      endDate: form.endDate,
      reason: form.reason,
      status: 'pending',
    })
    setForm({ type: '有給休暇', startDate: '', endDate: '', reason: '' })
    setShowForm(false)
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">休暇申請</h1>
            <p className="text-sm text-gray-500 mt-0.5">残有給休暇: <span className="font-semibold text-emerald-600">{currentUser.remainingLeave}日</span></p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Plus size={16} /> 申請する
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {submitted && (
          <div className="mb-4 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-sm text-emerald-700 flex items-center gap-2">
            <CheckCircle size={16} /> 休暇申請を送信しました。マネージャーの承認をお待ちください。
          </div>
        )}

        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">申請履歴</h2>

        {myRequests.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Clock size={40} className="mx-auto mb-3 opacity-30" />
            <p>申請履歴はありません</p>
          </div>
        ) : (
          <div className="space-y-3">
            {myRequests.map(req => {
              const cfg = STATUS_CONFIG[req.status]
              const Icon = cfg.icon
              return (
                <div key={req.id} className={`bg-white rounded-2xl border ${cfg.border} p-4 shadow-sm`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>
                          {req.type}
                        </span>
                        <span className={`flex items-center gap-1 text-xs font-medium ${cfg.text}`}>
                          <Icon size={12} /> {cfg.label}
                        </span>
                      </div>
                      <p className="text-base font-semibold text-gray-800">
                        {req.startDate === req.endDate
                          ? formatDate(parseISO(req.startDate), 'yyyy年M月d日（E）')
                          : `${formatDate(parseISO(req.startDate), 'M月d日')} – ${formatDate(parseISO(req.endDate), 'M月d日（E）')}`
                        }
                      </p>
                      {req.reason && (
                        <p className="text-sm text-gray-500 mt-1">{req.reason}</p>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 flex-shrink-0">
                      {formatDate(parseISO(req.createdAt), 'M/d 申請')}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Application modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-base font-semibold text-gray-800">休暇申請</h2>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">休暇種別</label>
                <div className="flex gap-2">
                  {LEAVE_TYPES.map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, type: t }))}
                      className={`flex-1 py-2 rounded-xl text-sm font-medium border transition-all
                        ${form.type === t ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">開始日</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={e => setForm(f => ({ ...f, startDate: e.target.value, endDate: f.endDate || e.target.value }))}
                    required
                    className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 focus:outline-none transition"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">終了日</label>
                  <input
                    type="date"
                    value={form.endDate}
                    min={form.startDate}
                    onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
                    required
                    className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 focus:outline-none transition"
                  />
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">事由</label>
                <textarea
                  value={form.reason}
                  onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                  rows={3}
                  placeholder="申請理由を入力してください"
                  className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 focus:outline-none transition resize-none"
                />
              </div>

              <p className="text-xs text-gray-400">残有給休暇: {currentUser.remainingLeave}日</p>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2.5 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium">
                  キャンセル
                </button>
                <button type="submit" className="flex-1 py-2.5 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-semibold shadow-sm">
                  申請する
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
