import { useEffect, useState, type FormEvent } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { linkApi, type Link } from '../../api/linkApi'
import { trainingApi, type Plan } from '../../api/trainingApi'
import { useAuth } from '../../auth/useAuth'
import { errorMessage } from '../../utils/errors'
import { formatDate } from '../../utils/format'
import './training.css'

export default function PlansPage() {
  const { user } = useAuth()
  const isCoach = user?.role === 'COACH'

  const [plans, setPlans] = useState<Plan[]>([])
  const [athletes, setAthletes] = useState<{ id: number; name: string }[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  // Form lập kế hoạch (chỉ HLV)
  const [athleteId, setAthleteId] = useState('')
  const [title, setTitle] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  useEffect(() => {
    let cancelled = false

    // Chỉ HLV mới cần danh sách VĐV đã liên kết để chọn
    const linksPromise: Promise<Link[]> = isCoach ? linkApi.list() : Promise.resolve([])

    Promise.all([trainingApi.listPlans(), linksPromise])
      .then(([planData, linkData]) => {
        if (cancelled) return
        setPlans(planData)
        setAthletes(
          linkData
            .filter((l) => l.status === 'ACCEPTED')
            .map((l) => ({ id: l.athleteId, name: l.athleteName })),
        )
        setError(null)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err))
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey, isCoach])

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    if (!athleteId || !title.trim() || !startDate || !endDate) {
      setError('Vui lòng nhập đầy đủ thông tin.')
      return
    }

    setIsBusy(true)
    setError(null)
    setSuccess(null)
    try {
      await trainingApi.createPlan({
        athleteId: Number(athleteId),
        title: title.trim(),
        startDate,
        endDate,
      })
      setSuccess('Đã tạo kế hoạch.')
      setAthleteId('')
      setTitle('')
      setStartDate('')
      setEndDate('')
      setReloadKey((k) => k + 1)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <>
      <h1 className="app-page-title">Kế hoạch tập</h1>
      <p className="app-page-sub">
        {isCoach
          ? 'Lập kế hoạch và theo dõi buổi tập cho các VĐV của bạn.'
          : 'Các kế hoạch tập luyện HLV dành cho bạn.'}
      </p>

      {error && <p className="tr-message tr-message--error">{error}</p>}
      {success && <p className="tr-message tr-message--success">{success}</p>}

      {isCoach && (
        <section className="tr-section">
          <h2 className="tr-section__title">Lập kế hoạch mới</h2>
          {athletes.length === 0 ? (
            <p className="tr-empty">Bạn chưa có VĐV nào được chấp nhận liên kết.</p>
          ) : (
            <form className="tr-form" onSubmit={handleCreate}>
              <label>
                VĐV
                <select value={athleteId} onChange={(e) => setAthleteId(e.target.value)} disabled={isBusy}>
                  <option value="">-- Chọn VĐV --</option>
                  {athletes.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Tên kế hoạch
                <input
                  type="text"
                  value={title}
                  maxLength={150}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={isBusy}
                  placeholder="VD: Chuẩn bị giải tháng 3"
                />
              </label>
              <label>
                Bắt đầu
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} disabled={isBusy} />
              </label>
              <label>
                Kết thúc
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} disabled={isBusy} />
              </label>
              <button type="submit" className="tr-button tr-button--primary" disabled={isBusy}>
                TẠO KẾ HOẠCH
              </button>
            </form>
          )}
        </section>
      )}

      <section className="tr-section">
        <h2 className="tr-section__title">Danh sách kế hoạch ({plans.length})</h2>
        {isLoading && <p className="tr-empty">Đang tải...</p>}
        {!isLoading && plans.length === 0 && <p className="tr-empty">Chưa có kế hoạch nào.</p>}
        <div className="tr-card-list">
          {plans.map((p) => {
            const done = p.sessions.filter((s) => s.status === 'DONE').length
            return (
              <RouterLink key={p.id} to={`/training/${p.id}`} className="tr-card">
                <div className="tr-card__title">{p.title}</div>
                <div className="tr-card__meta">
                  {isCoach ? `VĐV: ${p.athleteName}` : `HLV: ${p.coachName}`} · {formatDate(p.startDate)} –{' '}
                  {formatDate(p.endDate)} · Hoàn thành {done}/{p.sessions.length} buổi
                </div>
              </RouterLink>
            )
          })}
        </div>
      </section>
    </>
  )
}
