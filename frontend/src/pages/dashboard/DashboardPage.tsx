import { useAuth } from '../../auth/useAuth'

// Placeholder cho Giai đoạn 5b: dashboard thật sẽ lấy dữ liệu từ API.
export default function DashboardPage() {
  const { user } = useAuth()
  if (!user) return null

  const greeting =
    user.role === 'COACH'
      ? 'Bảng điều khiển của huấn luyện viên.'
      : 'Bảng điều khiển của vận động viên.'

  return (
    <>
      <h1 className="app-page-title">Xin chào, {user.fullName}</h1>
      <p className="app-page-sub">{greeting}</p>
      <p className="app-page-sub">Số liệu thực tế sẽ hiển thị ở bước tiếp theo.</p>
    </>
  )
}
