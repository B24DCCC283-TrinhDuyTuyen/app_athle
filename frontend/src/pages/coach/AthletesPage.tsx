import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { performanceApi, KIND_LABEL, type PerformanceRecord, type PersonalBest } from '../../api/performanceApi'
import { trainingApi, type Plan } from '../../api/trainingApi'
import { useLinks } from '../../hooks/useLinks'
import { errorMessage } from '../../utils/errors'
import { formatDate } from '../../utils/format'
import { formatTime } from '../../utils/time'
import '../training/training.css'

interface AthleteDetail {
  pbs: PersonalBest[]
  records: PerformanceRecord[]
  plans: Plan[]
}

// Danh sách VĐV đang được HLV này huấn luyện. Bấm vào một VĐV để xem thông tin ngay bên dưới.
export default function AthletesPage() {
  const { links, error } = useLinks()

  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [detail, setDetail] = useState<AthleteDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)

  // Tải thông tin của VĐV đang chọn
  useEffect(() => {
    if (selectedId === null) return
    let cancelled = false

    Promise.all([
      performanceApi.athletePersonalBests(selectedId),
      performanceApi.athleteRecords(selectedId),
      trainingApi.listPlans(),
    ])
      .then(([pbs, records, plans]) => {
        if (cancelled) return
        setDetail({
          pbs,
          records,
          plans: plans.filter((p) => p.athleteId === selectedId),
        })
        setDetailError(null)
      })
      .catch((err) => {
        if (!cancelled) setDetailError(errorMessage(err))
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [selectedId])

  function selectAthlete(athleteId: number) {
    if (athleteId === selectedId) return
    setSelectedId(athleteId)
    setDetail(null)
    setDetailError(null)
    setDetailLoading(true)
  }

  if (error) return <p className="dashboard-error">{error}</p>
  if (!links) return <p className="app-page-sub">Đang tải...</p>

  const athletes = links.filter((l) => l.status === 'ACCEPTED')
  const selectedLink = athletes.find((l) => l.athleteId === selectedId)

  const sessions = detail?.plans.flatMap((p) => p.sessions) ?? []
  const doneCount = sessions.filter((s) => s.status === 'DONE').length
  const recentRecords = detail?.records.slice(0, 5) ?? []

  return (
    <>
      <h1 className="app-page-title">VĐV của tôi</h1>
      <p className="app-page-sub">
        Các VĐV đang được bạn huấn luyện. <Link to="/links">Quản lý liên kết</Link>
      </p>

      {athletes.length === 0 && (
        <section className="tr-section">
          <p className="tr-empty">Chưa có VĐV nào.</p>
        </section>
      )}

      {athletes.length > 0 && (
        <section className="tr-section">
          <h2 className="tr-section__title">Chọn VĐV để xem thông tin</h2>
          <div className="tr-card-list">
            {athletes.map((l) => (
              <div
                key={l.id}
                role="button"
                tabIndex={0}
                className={`tr-card ${l.athleteId === selectedId ? 'tr-card--active' : ''}`}
                onClick={() => selectAthlete(l.athleteId)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    selectAthlete(l.athleteId)
                  }
                }}
              >
                <div className="tr-card__title">{l.athleteName}</div>
                <div className="tr-card__meta">Liên kết từ {formatDate(l.respondedAt ?? l.requestedAt)}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {selectedLink && (
        <section className="tr-section">
          <h2 className="tr-section__title">Thông tin VĐV: {selectedLink.athleteName}</h2>

          {detailLoading && <p className="tr-empty">Đang tải...</p>}
          {detailError && <p className="tr-message tr-message--error">{detailError}</p>}

          {detail && (
            <>
              <div className="tr-stat-grid">
                <div className="tr-stat">
                  <div className="tr-stat__label">Liên kết từ</div>
                  <div className="tr-stat__value">{formatDate(selectedLink.respondedAt ?? selectedLink.requestedAt)}</div>
                </div>
                <div className="tr-stat">
                  <div className="tr-stat__label">Kế hoạch tập</div>
                  <div className="tr-stat__value">{detail.plans.length}</div>
                </div>
                <div className="tr-stat">
                  <div className="tr-stat__label">Buổi tập đã hoàn thành</div>
                  <div className="tr-stat__value">{doneCount}</div>
                </div>
                <div className="tr-stat">
                  <div className="tr-stat__label">Số thành tích đã ghi</div>
                  <div className="tr-stat__value">{detail.records.length}</div>
                </div>
              </div>

              <h3 className="tr-section__title">Kỷ lục cá nhân (thi đấu)</h3>
              {detail.pbs.length === 0 ? (
                <p className="tr-empty">Chưa có thành tích thi đấu nào.</p>
              ) : (
                <table className="tr-table">
                  <thead>
                    <tr>
                      <th>Nội dung</th>
                      <th>Ngày đạt</th>
                      <th className="tr-num">Thời gian</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.pbs.map((pb) => (
                      <tr key={pb.event}>
                        <td>{pb.eventLabel}</td>
                        <td>{formatDate(pb.recordedDate)}</td>
                        <td className="tr-num">{formatTime(pb.timeMillis)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              <h3 className="tr-section__title">Thành tích gần đây</h3>
              {recentRecords.length === 0 ? (
                <p className="tr-empty">Chưa có thành tích nào.</p>
              ) : (
                <table className="tr-table">
                  <thead>
                    <tr>
                      <th>Ngày</th>
                      <th>Nội dung</th>
                      <th>Loại</th>
                      <th className="tr-num">Thời gian</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRecords.map((r) => (
                      <tr key={r.id}>
                        <td>{formatDate(r.recordedDate)}</td>
                        <td>{r.eventLabel}</td>
                        <td>{KIND_LABEL[r.kind]}</td>
                        <td className="tr-num">{formatTime(r.timeMillis)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              <h3 className="tr-section__title">Kế hoạch tập</h3>
              {detail.plans.length === 0 ? (
                <p className="tr-empty">Chưa có kế hoạch nào cho VĐV này.</p>
              ) : (
                <div className="tr-card-list">
                  {detail.plans.map((p) => {
                    const done = p.sessions.filter((s) => s.status === 'DONE').length
                    return (
                      <Link key={p.id} to={`/training/${p.id}`} className="tr-card">
                        <div className="tr-card__title">{p.title}</div>
                        <div className="tr-card__meta">
                          {formatDate(p.startDate)} – {formatDate(p.endDate)} · Hoàn thành {done}/{p.sessions.length} buổi
                        </div>
                      </Link>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </section>
      )}
    </>
  )
}
