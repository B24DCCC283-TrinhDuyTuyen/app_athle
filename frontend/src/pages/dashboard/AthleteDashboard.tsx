import { Link } from 'react-router-dom'
import PeopleList from '../../components/people/PeopleList'
import { useLinks } from '../../hooks/useLinks'
import { formatDate } from '../../utils/format'

// Tổng quan dành cho VĐV: số HLV đang hướng dẫn và các lời mời chờ phản hồi
export default function AthleteDashboard({ name }: { name: string }) {
  const { links, error } = useLinks()

  if (error) return <p className="dashboard-error">{error}</p>
  if (!links) return <p className="app-page-sub">Đang tải số liệu...</p>

  const coaches = links.filter((l) => l.status === 'ACCEPTED')
  const invitations = links.filter((l) => l.status === 'PENDING' && l.initiatedBy === 'COACH')

  return (
    <>
      <h1 className="app-page-title">Xin chào, {name}</h1>
      <p className="app-page-sub">Tổng quan các HLV đang hướng dẫn bạn.</p>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-card__value">{coaches.length}</span>
          <span className="stat-card__label">HLV đang hướng dẫn</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__value">{invitations.length}</span>
          <span className="stat-card__label">Lời mời chờ bạn trả lời</span>
        </div>
      </div>

      <section className="dashboard-section">
        <div className="dashboard-section__head">
          <h2>HLV của tôi</h2>
          <Link to="/athlete/coaches">Xem tất cả</Link>
        </div>
        <PeopleList
          items={coaches.slice(0, 5).map((l) => ({
            id: l.coachId,
            name: l.coachName,
            meta: `Liên kết từ ${formatDate(l.respondedAt)}`,
          }))}
          emptyText="Bạn chưa có HLV nào. Hãy gửi yêu cầu ở mục Liên kết."
        />
      </section>
    </>
  )
}
