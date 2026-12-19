import { Link } from 'react-router-dom'
import PeopleList from '../../components/people/PeopleList'
import { useLinks } from '../../hooks/useLinks'
import { formatDate } from '../../utils/format'

// Danh sách HLV đang hướng dẫn VĐV này
export default function CoachesPage() {
  const { links, error } = useLinks()

  if (error) return <p className="dashboard-error">{error}</p>
  if (!links) return <p className="app-page-sub">Đang tải...</p>

  const coaches = links.filter((l) => l.status === 'ACCEPTED')

  return (
    <>
      <h1 className="app-page-title">HLV của tôi</h1>
      <p className="app-page-sub">
        Các HLV đang hướng dẫn bạn. <Link to="/links">Quản lý liên kết</Link>
      </p>

      <PeopleList
        items={coaches.map((l) => ({
          id: l.coachId,
          name: l.coachName,
          meta: `Liên kết từ ${formatDate(l.respondedAt)}`,
        }))}
        emptyText="Bạn chưa có HLV nào."
      />
    </>
  )
}
