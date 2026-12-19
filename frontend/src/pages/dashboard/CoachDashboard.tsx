import { Link } from 'react-router-dom'
import PeopleList from '../../components/people/PeopleList'
import { useLinks } from '../../hooks/useLinks'
import { formatDate } from '../../utils/format'

// Tổng quan dành cho HLV: số VĐV đang huấn luyện và các yêu cầu chờ duyệt
export default function CoachDashboard({ name }: { name: string }) {
  const { links, error } = useLinks()

  if (error) return <p className="dashboard-error">{error}</p>
  if (!links) return <p className="app-page-sub">Đang tải số liệu...</p>

  // Chỉ lấy liên kết đã được chấp nhận, hoặc yêu cầu do VĐV gửi và đang chờ HLV trả lời
  const athletes = links.filter((l) => l.status === 'ACCEPTED')
  const incoming = links.filter((l) => l.status === 'PENDING' && l.initiatedBy === 'ATHLETE')

  return (
    <>
      <h1 className="app-page-title">Xin chào, {name}</h1>
      <p className="app-page-sub">Tổng quan các VĐV bạn đang huấn luyện.</p>

      <div className="stat-grid">
        <div className="stat-card">
          <span className="stat-card__value">{athletes.length}</span>
          <span className="stat-card__label">VĐV đang huấn luyện</span>
        </div>
        <div className="stat-card">
          <span className="stat-card__value">{incoming.length}</span>
          <span className="stat-card__label">Yêu cầu chờ bạn duyệt</span>
        </div>
      </div>

      <section className="dashboard-section">
        <div className="dashboard-section__head">
          <h2>VĐV gần đây</h2>
          <Link to="/coach/athletes">Xem tất cả</Link>
        </div>
        <PeopleList
          items={athletes.slice(0, 5).map((l) => ({
            id: l.athleteId,
            name: l.athleteName,
            meta: `Liên kết từ ${formatDate(l.respondedAt)}`,
          }))}
          emptyText="Chưa có VĐV nào. Hãy mời VĐV ở mục Liên kết."
        />
      </section>
    </>
  )
}
