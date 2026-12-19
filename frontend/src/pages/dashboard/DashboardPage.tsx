import { useAuth } from '../../auth/useAuth'
import AthleteDashboard from './AthleteDashboard'
import CoachDashboard from './CoachDashboard'
import './DashboardPage.css'

// Trang /dashboard chỉ chọn giao diện theo vai trò, phần nội dung nằm trong từng component riêng
export default function DashboardPage() {
  const { user } = useAuth()
  if (!user) return null

  return user.role === 'COACH' ? (
    <CoachDashboard name={user.fullName} />
  ) : (
    <AthleteDashboard name={user.fullName} />
  )
}
