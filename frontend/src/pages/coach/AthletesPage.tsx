import { Link } from 'react-router-dom'
import PeopleList from '../../components/people/PeopleList'
import { useLinks } from '../../hooks/useLinks'
import { formatDate } from '../../utils/format'

// Danh sách VĐV đang được HLV này huấn luyện
export default function AthletesPage() {
  const { links, error } = useLinks()

  if (error) return <p className="dashboard-error">{error}</p>
  if (!links) return <p className="app-page-sub">Đang tải...</p>

  const athletes = links.filter((l) => l.status === 'ACCEPTED')

  return (
    <>
      <h1 className="app-page-title">VĐV của tôi</h1>
      <p className="app-page-sub">
        Các VĐV đang được bạn huấn luyện. <Link to="/links">Quản lý liên kết</Link>
      </p>

      <PeopleList
        items={athletes.map((l) => ({
          id: l.athleteId,
          name: l.athleteName,
          meta: `Liên kết từ ${formatDate(l.respondedAt)}`,
        }))}
        emptyText="Chưa có VĐV nào."
      />

      {athletes.length > 0 && (
        <section className="dash-section">
          <div className="dash-section__head">
            <h2>Xem thành tích</h2>
          </div>
          <div className="dash-actions">
            {athletes.map((l) => (
              <Link key={l.id} to={`/coach/performance?athlete=${l.athleteId}`} className="dash-action">
                Thành tích · {l.athleteName}
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
