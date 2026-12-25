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

// Tổng quan dành cho VĐV
export default function AthleteDashboard({ name }: { name: string }) {
  const [reloadKey, setReloadKey] = useState(0)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const { links, error } = useLinks(reloadKey)

  // Chấp nhận hoặc từ chối lời mời ngay trên dashboard, rồi tải lại dữ liệu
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

  const coaches = (links ?? []).filter((l) => l.status === 'ACCEPTED')
  // Lời mời do HLV gửi, đang chờ VĐV trả lời
  const invitations = (links ?? []).filter((l) => l.status === 'PENDING' && l.initiatedBy === 'COACH')
  // Yêu cầu VĐV đã gửi, đang chờ HLV trả lời
  const sent = (links ?? []).filter((l) => l.status === 'PENDING' && l.initiatedBy === 'ATHLETE')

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
          Tìm HLV
        </Link>
        <Link to="/athlete/coaches" className="dash-action">
          Xem HLV của tôi
        </Link>
      </div>

      <div className="stat-grid">
        <StatCard value={coaches.length} label="HLV đang hướng dẫn" />
        <StatCard value={invitations.length} label="Lời mời chờ bạn trả lời" />
        <StatCard value={sent.length} label="Yêu cầu đang chờ HLV" />
      </div>

      <TrainingStats isCoach={false} />

      <section className="dash-section">
        <div className="dash-section__head">
          <h2>Lời mời từ HLV</h2>
        </div>
        <IncomingRequests
          items={invitations.map((l) => ({
            id: l.id,
            name: l.coachName,
            meta: `Mời ngày ${formatDate(l.requestedAt)}`,
          }))}
          busy={busy}
          emptyText="Không có lời mời nào đang chờ."
          onAccept={(id) => respond(id, true)}
          onReject={(id) => respond(id, false)}
        />
      </section>

      <section className="dash-section">
        <div className="dash-section__head">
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
