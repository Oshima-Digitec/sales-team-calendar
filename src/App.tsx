import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import LoginPage from './pages/LoginPage'
import TodayPage from './pages/TodayPage'
import MyCalendarPage from './pages/MyCalendarPage'
import TeamDayPage from './pages/TeamDayPage'
import TeamWeekPage from './pages/TeamWeekPage'
import MembersPage from './pages/MembersPage'
import MemberCalendarPage from './pages/MemberCalendarPage'
import LeaveRequestPage from './pages/LeaveRequestPage'
import LeaveApprovalPage from './pages/LeaveApprovalPage'
import NotificationsPage from './pages/NotificationsPage'
import ReportPage from './pages/ReportPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<Layout />}>
          <Route index element={<TodayPage />} />
          <Route path="my-calendar" element={<MyCalendarPage />} />
          <Route path="team-day" element={<TeamDayPage />} />
          <Route path="team-week" element={<TeamWeekPage />} />
          <Route path="members" element={<MembersPage />} />
          <Route path="members/:userId" element={<MemberCalendarPage />} />
          <Route path="leave" element={<LeaveRequestPage />} />
          <Route path="leave-approval" element={<LeaveApprovalPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="report" element={<ReportPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
