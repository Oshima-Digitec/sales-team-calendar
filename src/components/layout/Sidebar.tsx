import { NavLink, useNavigate } from 'react-router-dom'
import {
  CalendarDays, Users, LayoutGrid, User, Bell, FileText,
  CalendarCheck, LogOut, ChevronLeft, Menu,
} from 'lucide-react'
import { useStore } from '../../store/useStore'
import Avatar from '../ui/Avatar'
import { useState } from 'react'

const navItems = [
  { to: '/',           icon: CalendarCheck, label: 'ホーム'           },
  { to: '/my-calendar',icon: CalendarDays,  label: 'マイカレンダー'   },
  { to: '/team-day',   icon: Users,         label: 'チーム日次'       },
  { to: '/team-week',  icon: LayoutGrid,    label: 'チーム週次'       },
  { to: '/leave',      icon: FileText,      label: '休暇申請'         },
  { to: '/members',    icon: User,          label: 'メンバー'         },
  { to: '/notifications', icon: Bell,       label: '通知'             },
]

const managerItems = [
  { to: '/leave-approval', icon: FileText, label: '休暇承認'   },
  { to: '/report',         icon: LayoutGrid, label: 'レポート' },
]

interface Props {
  collapsed: boolean
  setCollapsed: (v: boolean) => void
}

export default function Sidebar({ collapsed, setCollapsed }: Props) {
  const { currentUser, logout, notifications } = useStore()
  const navigate = useNavigate()
  const unread = notifications.filter(n => n.userId === currentUser?.id && !n.read).length

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (!currentUser) return null

  return (
    <aside
      className={`
        flex flex-col h-full bg-white border-r border-gray-200
        transition-all duration-300 ease-in-out
        ${collapsed ? 'w-16' : 'w-56'}
      `}
    >
      {/* Logo / collapse button */}
      <div className={`flex items-center h-14 px-3 border-b border-gray-200 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && (
          <span className="font-bold text-indigo-600 text-base tracking-tight">SalesSync</span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          {collapsed ? <Menu size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-0.5 px-2">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors relative
               ${isActive
                 ? 'bg-indigo-50 text-indigo-700'
                 : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
               }
               ${collapsed ? 'justify-center' : ''}
              `
            }
            title={collapsed ? label : undefined}
          >
            <div className="relative flex-shrink-0">
              <Icon size={18} />
              {label === '通知' && unread > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-rose-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </div>
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}

        {/* Manager / Admin section */}
        {(currentUser.role === 'manager' || currentUser.role === 'admin') && (
          <>
            {!collapsed && (
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-2.5 pt-4 pb-1">
                管理
              </p>
            )}
            {collapsed && <div className="my-2 border-t border-gray-200" />}
            {managerItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors
                   ${isActive
                     ? 'bg-indigo-50 text-indigo-700'
                     : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                   }
                   ${collapsed ? 'justify-center' : ''}
                  `
                }
                title={collapsed ? label : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* User profile */}
      <div className={`border-t border-gray-200 p-3 ${collapsed ? 'flex justify-center' : ''}`}>
        {collapsed ? (
          <button onClick={handleLogout} title="ログアウト" className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors">
            <LogOut size={16} />
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <Avatar user={currentUser} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">{currentUser.name}</p>
              <p className="text-xs text-gray-500 truncate">{currentUser.title}</p>
            </div>
            <button onClick={handleLogout} title="ログアウト" className="p-1.5 hover:bg-red-50 hover:text-red-500 rounded-lg text-gray-400 transition-colors">
              <LogOut size={15} />
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
