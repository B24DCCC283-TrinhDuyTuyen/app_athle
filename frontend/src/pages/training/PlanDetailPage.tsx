import { useEffect, useState, type FormEvent } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { trainingApi, type Plan, type SessionStatus } from '../../api/trainingApi'
import { useAuth } from '../../auth/useAuth'
import { errorMessage } from '../../utils/errors'
import { formatDate } from '../../utils/format'
import './training.css'

const STATUS_LABEL: Record<SessionStatus, string> = {
  PLANNED: 'Chưa tập',
  DONE: 'Đã hoàn thành',
  SKIPPED: 'Đã bỏ qua',
}

const STATUS_BADGE_CLASS: Record<SessionStatus, string> = {
  PLANNED: '',
  DONE: 'tr-badge--done',
  SKIPPED: 'tr-badge--skipped',
}

export default function PlanDetailPage() {
  const { planId } = useParams()
  const { user } = useAuth()
  const isCoach = user?.role === 'COACH'

  const [plan, setPlan] = useState<Plan | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  // Form thêm buổi tập (chỉ HLV)
  const [sessionDate, setSessionDate] = useState('')
  const [sessionTitle, setSessionTitle] = useState('')
  const [content, setContent] = useState('')
  const [distance, setDistance] = useState('')

  useEffect(() => {
    let cancelled = false
    const id = Number(planId)

    trainingApi
      .getPlan(id)
      .then((data) => {
        if (cancelled) return
        setPlan(data)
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
  }, [planId, reloadKey])

  // Chạy một thao tác, báo kết quả, rồi tải lại kế hoạch. Trả về true nếu thành công.
  async function run(action: () => Promise<unknown>, successText: string): Promise<boolean> {
    setIsBusy(true)
    setError(null)
    setSuccess(null)
    try {
      await action()
      setSuccess(successText)
      setReloadKey((k) => k + 1)
      return true
    } catch (err) {
      setError(errorMessage(err))
      return false
    } finally {
      setIsBusy(false)
    }
  }

  async function handleAddSession(e: FormEvent) {
    e.preventDefault()
    if (!plan) return
    if (!sessionDate || !sessionTitle.trim()) {
      setError('Vui lòng nhập ngày và tên buổi tập.')
      return
    }

    const targetDistance = distance.trim() === '' ? undefined : Number(distance)
    if (targetDistance !== undefined && (!Number.isInteger(targetDistance) || targetDistance <= 0)) {
      setError('Quãng đường phải là số nguyên dương (mét).')
      return
    }

    const ok = await run(
      () =>
        trainingApi.addSession(plan.id, {
          sessionDate,
          title: sessionTitle.trim(),
          content: content.trim() || undefined,
          targetDistanceMeters: targetDistance,
        }),
      'Đã thêm buổi tập.',
    )

    // Chỉ xóa form khi lưu thành công, để HLV không phải nhập lại nếu lỗi
    if (ok) {
      setSessionDate('')
      setSessionTitle('')
      setContent('')
      setDistance('')
    }
  }

  if (isLoading) return <p className="tr-empty">Đang tải...</p>

  if (!plan) {
    return (
      <>
        <p className="tr-message tr-message--error">{error ?? 'Không tìm thấy kế hoạch.'}</p>
        <RouterLink to="/training">← Quay lại danh sách</RouterLink>
      </>
    )
  }

  const doneCount = plan.sessions.filter((s) => s.status === 'DONE').length

  return (
    <>
      <RouterLink to="/training" className="app-page-sub">
        ← Kế hoạch tập
      </RouterLink>
      <h1 className="app-page-title">{plan.title}</h1>
      <p className="app-page-sub">
        {isCoach ? `VĐV: ${plan.athleteName}` : `HLV: ${plan.coachName}`} · {formatDate(plan.startDate)} –{' '}
        {formatDate(plan.endDate)} · Hoàn thành {doneCount}/{plan.sessions.length} buổi
      </p>

      {error && <p className="tr-message tr-message--error">{error}</p>}
      {success && <p className="tr-message tr-message--success">{success}</p>}

      {isCoach && (
        <section className="tr-section">
          <h2 className="tr-section__title">Thêm buổi tập</h2>
          <form className="tr-form" onSubmit={handleAddSession}>
            <label>
              Ngày
              <input
                type="date"
                value={sessionDate}
                min={plan.startDate}
                max={plan.endDate}
                onChange={(e) => setSessionDate(e.target.value)}
                disabled={isBusy}
              />
            </label>
            <label>
              Tên buổi tập
              <input
                type="text"
                value={sessionTitle}
                maxLength={150}
                onChange={(e) => setSessionTitle(e.target.value)}
                disabled={isBusy}
                placeholder="VD: Chạy 400m x 6 lần"
              />
            </label>
            <label>
              Quãng đường (m)
              <input
                type="number"
                min={1}
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
                disabled={isBusy}
                placeholder="Không bắt buộc"
              />
            </label>
            <label className="tr-form__wide">
              Nội dung
              <textarea
                rows={3}
                maxLength={1000}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                disabled={isBusy}
              />
            </label>
            <button type="submit" className="tr-button tr-button--primary" disabled={isBusy}>
              THÊM BUỔI TẬP
            </button>
          </form>
        </section>
      )}

      <section className="tr-section">
        <h2 className="tr-section__title">Các buổi tập ({plan.sessions.length})</h2>
        {plan.sessions.length === 0 && <p className="tr-empty">Chưa có buổi tập nào.</p>}
        {plan.sessions.map((s) => (
          <div key={s.id} className="tr-session">
            <div className="tr-session__date">{formatDate(s.sessionDate)}</div>
            <div>
              <div>
                <span className="tr-session__title">{s.title}</span>
                <span className={`tr-badge ${STATUS_BADGE_CLASS[s.status]}`}>{STATUS_LABEL[s.status]}</span>
              </div>
              {s.targetDistanceMeters !== null && (
                <div className="tr-session__content">Quãng đường: {s.targetDistanceMeters} m</div>
              )}
              {s.content && <div className="tr-session__content">{s.content}</div>}
            </div>
            {!isCoach && (
              <div className="tr-actions">
                <button
                  type="button"
                  className={`tr-button tr-button--small ${s.status === 'DONE' ? 'tr-button--active' : ''}`}
                  disabled={isBusy}
                  onClick={() => run(() => trainingApi.updateSessionStatus(s.id, 'DONE'), 'Đã đánh dấu hoàn thành.')}
                >
                  HOÀN THÀNH
                </button>
                <button
                  type="button"
                  className={`tr-button tr-button--small ${s.status === 'SKIPPED' ? 'tr-button--active' : ''}`}
                  disabled={isBusy}
                  onClick={() => run(() => trainingApi.updateSessionStatus(s.id, 'SKIPPED'), 'Đã đánh dấu bỏ qua.')}
                >
                  BỎ QUA
                </button>
                <button
                  type="button"
                  className="tr-button tr-button--small"
                  disabled={isBusy || s.status === 'PLANNED'}
                  onClick={() => run(() => trainingApi.updateSessionStatus(s.id, 'PLANNED'), 'Đã đặt lại.')}
                >
                  ĐẶT LẠI
                </button>
              </div>
            )}
          </div>
        ))}
      </section>
    </>
  )
}
