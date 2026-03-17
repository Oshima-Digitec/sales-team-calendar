import { useState } from 'react'
import { Outlet, Navigate } from 'react-router-dom'
import { useStore } from '../../store/useStore'
import Sidebar from './Sidebar'

export default function Layout() {
  const { currentUser } = useStore()
  const [collapsed, setCollapsed] = useState(false)

  if (!currentUser) return <Navigate to="/login" replace />

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}
