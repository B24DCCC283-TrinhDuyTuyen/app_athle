import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../../api/apiClient'
import { linkApi } from '../../api/linkApi'
import IncomingRequests from '../../components/dashboard/IncomingRequests'
import StatCard from '../../components/dashboard/StatCard'
import TrainingStats from '../../components/dashboard/TrainingStats'
import PeopleList from '../../components/people/PeopleList'
import { useLinks } from '../../hooks/useLinks'
import { formatDate } from '../../utils/format'
import { greetingFor, todayLabel } from '../../utils/greeting'
import '../../components/dashboard/dashboard.css'

// Tổng quan dành cho HLV
export default function CoachDashboard({ name }: { name: string }) {
  const [reloadKey, setReloadKey] = useState(0)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const { links, error } = useLinks(reloadKey)

  // Chấp nhận hoặc từ chối yêu cầu ngay trên dashboard, rồi tải lại dữ liệu
  async function respond(linkId: number, accept: boolean) {
    setBusy(true)
    setActionError(null)
    try {
      if (accept) {
        await linkApi.accept(linkId)
      } else {
        await linkApi.reject(linkId)
      }
      setReloadKey((k) => k + 1)
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Không thể kết nối tới máy chủ.')
    } finally {
      setBusy(false)
    }
  }

  if (!links && !error) return <p className="app-page-sub">Đang tải...</p>

  const athletes = (links ?? []).filter((l) => l.status === 'ACCEPTED')
  // Yêu cầu do VĐV gửi, đang chờ HLV trả lời
  const incoming = (links ?? []).filter((l) => l.status === 'PENDING' && l.initiatedBy === 'ATHLETE')
  // Lời mời HLV đã gửi, đang chờ VĐV trả lời
  const sent = (links ?? []).filter((l) => l.status === 'PENDING' && l.initiatedBy === 'COACH')

  const now = new Date()
  const message = error ?? actionError

  return (
    <>
      <header className="dash-greeting">
        <p className="dash-greeting__date">{todayLabel(now)}</p>
        <h1 className="dash-greeting__title">
          {greetingFor(now)}, {name}
        </h1>
      </header>

      {message && <p className="dashboard-error">{message}</p>}

      <div className="dash-actions">
        <Link to="/links" className="dash-action dash-action--primary">
          Mời hoặc duyệt liên kết
        </Link>
        <Link to="/coach/athletes" className="dash-action">
          Xem VĐV của tôi
        </Link>
      </div>

      <div className="stat-grid">
        <StatCard value={athletes.length} label="VĐV đang huấn luyện" />
        <StatCard value={incoming.length} label="Yêu cầu chờ bạn duyệt" />
        <StatCard value={sent.length} label="Lời mời đang chờ VĐV" />
      </div>

      <TrainingStats isCoach />

      <section className="dash-section">
        <div className="dash-section__head">
          <h2>Yêu cầu cần xử lý</h2>
        </div>
        <IncomingRequests
          items={incoming.map((l) => ({
            id: l.id,
            name: l.athleteName,
            meta: `Gửi ngày ${formatDate(l.requestedAt)}`,
          }))}
          busy={busy}
          emptyText="Không có yêu cầu nào đang chờ."
          onAccept={(id) => respond(id, true)}
          onReject={(id) => respond(id, false)}
        />
      </section>

      <section className="dash-section">
        <div className="dash-section__head">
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
