import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { performanceApi, type PersonalBest } from '../../api/performanceApi'
import { trainingApi, type Plan } from '../../api/trainingApi'
import { errorMessage } from '../../utils/errors'
import { formatTime } from '../../utils/time'
import StatCard from './StatCard'
import '../../pages/training/training.css'

// Tóm tắt tập luyện và thành tích hiển thị trên trang Tổng quan
export default function TrainingStats({ isCoach }: { isCoach: boolean }) {
  const [plans, setPlans] = useState<Plan[]>([])
  const [pbs, setPbs] = useState<PersonalBest[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false

    // Thành tích cá nhân chỉ tồn tại với VĐV, HLV không gọi API này
    const pbPromise: Promise<PersonalBest[]> = isCoach
      ? Promise.resolve([])
      : performanceApi.myPersonalBests()

    Promise.all([trainingApi.listPlans(), pbPromise])
      .then(([planData, pbData]) => {
        if (cancelled) return
        setPlans(planData)
        setPbs(pbData)
        setError(null)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err))
      })
      .finally(() => {
        if (!cancelled) setLoaded(true)
      })

    return () => {
      cancelled = true
    }
  }, [isCoach])

  const sessions = plans.flatMap((p) => p.sessions)
  const doneCount = sessions.filter((s) => s.status === 'DONE').length
  const plannedCount = sessions.filter((s) => s.status === 'PLANNED').length

  return (
    <section className="dash-section">
      <div className="dash-section__head">
        <h2>Tập luyện và thành tích</h2>
        <Link to={isCoach ? '/coach/performance' : '/performance'}>Xem thành tích</Link>
      </div>

      {error && <p className="dashboard-error">{error}</p>}
      {!loaded && !error && <p className="app-page-sub">Đang tải...</p>}

      {loaded && (
        <>
          <div className="stat-grid">
            <StatCard value={plans.length} label={isCoach ? 'Kế hoạch đã lập' : 'Kế hoạch được giao'} />
            <StatCard value={doneCount} label="Buổi tập đã hoàn thành" />
            <StatCard
              value={plannedCount}
              label={isCoach ? 'Buổi tập chưa được cập nhật' : 'Buổi tập chưa tập'}
            />
            {!isCoach && <StatCard value={pbs.length} label="Nội dung có kỷ lục" />}
          </div>

          {!isCoach && pbs.length > 0 && (
            <div className="tr-stat-grid">
              {pbs.slice(0, 3).map((pb) => (
                <div key={pb.event} className="tr-stat">
                  <div className="tr-stat__label">Kỷ lục {pb.eventLabel}</div>
                  <div className="tr-stat__value">{formatTime(pb.timeMillis)}</div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  )
}
