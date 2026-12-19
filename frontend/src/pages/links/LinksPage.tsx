import { useEffect, useState } from 'react'
import { ApiError } from '../../api/apiClient'
import { linkApi, type Candidate, type Link } from '../../api/linkApi'
import { useAuth } from '../../auth/useAuth'
import './LinksPage.css'

export default function LinksPage() {
  const { user } = useAuth()
  const myRole = user?.role

  const [links, setLinks] = useState<Link[]>([])
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Tăng giá trị này để effect bên dưới chạy lại và tải dữ liệu mới
  const [reloadKey, setReloadKey] = useState(0)

  // Tải danh sách liên kết và danh sách người có thể chọn
  useEffect(() => {
    let cancelled = false

    Promise.all([linkApi.list(), linkApi.candidates()])
      .then(([linkData, candidateData]) => {
        if (cancelled) return
        setLinks(linkData)
        setCandidates(candidateData)
        setError(null)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Không thể tải dữ liệu.')
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  // Chạy một thao tác, báo kết quả, rồi tải lại dữ liệu
  async function run(action: () => Promise<void>, successText: string) {
    setIsBusy(true)
    setError(null)
    setSuccess(null)
    try {
      await action()
      setSuccess(successText)
      setReloadKey((k) => k + 1)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể kết nối tới máy chủ.')
    } finally {
      setIsBusy(false)
    }
  }

  function handleSendNew() {
    const id = Number(selectedId)
    if (!id) return

    if (myRole === 'COACH') {
      run(() => linkApi.inviteAthlete(id), 'Đã gửi lời mời cho VĐV.')
    } else {
      run(() => linkApi.sendToCoach(id), 'Đã gửi yêu cầu cho HLV.')
    }
    setSelectedId('')
  }

  if (!user) return null

  // Lời mời do bên kia gửi cho mình
  const incoming = links.filter((l) => l.status === 'PENDING' && l.initiatedBy !== user.role)
  // Yêu cầu do mình gửi và đang chờ
  const outgoing = links.filter((l) => l.status === 'PENDING' && l.initiatedBy === user.role)
  // Các liên kết đã được chấp nhận
  const active = links.filter((l) => l.status === 'ACCEPTED')

  // Bên kia trong liên kết: HLV thì là VĐV, VĐV thì là HLV
  const otherName = (l: Link) => (user.role === 'COACH' ? l.athleteName : l.coachName)

  const selectLabel = user.role === 'COACH' ? 'CHỌN VẬN ĐỘNG VIÊN' : 'CHỌN HUẤN LUYỆN VIÊN'
  const sendLabel = user.role === 'COACH' ? 'GỬI LỜI MỜI' : 'GỬI YÊU CẦU'

  return (
    <>
      <h1 className="app-page-title">Liên kết</h1>
      <p className="app-page-sub">
        {user.role === 'COACH'
          ? 'Quản lý các VĐV bạn huấn luyện.'
          : 'Quản lý các HLV đang hướng dẫn bạn.'}
      </p>

      {error && <p className="links-message links-message--error">{error}</p>}
      {success && <p className="links-message links-message--success">{success}</p>}
      {isLoading && <p className="app-page-sub">Đang tải...</p>}

      <section className="links-section">
        <h2 className="links-section__title">Gửi {user.role === 'COACH' ? 'lời mời' : 'yêu cầu'} mới</h2>
        <div className="links-form">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            disabled={isBusy}
            aria-label={selectLabel}
          >
            <option value="">-- {selectLabel} --</option>
            {candidates.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName} (@{c.username})
              </option>
            ))}
          </select>
          <button
            type="button"
            className="links-button links-button--primary"
            onClick={handleSendNew}
            disabled={isBusy || !selectedId}
          >
            {sendLabel}
          </button>
        </div>
      </section>

      <section className="links-section">
        <h2 className="links-section__title">Đang chờ bạn trả lời ({incoming.length})</h2>
        {incoming.length === 0 && <p className="links-empty">Không có lời mời nào.</p>}
        {incoming.map((l) => (
          <div key={l.id} className="links-row">
            <div className="links-row__info">
              <span className="links-row__name">{otherName(l)}</span>
              <span className="links-row__meta">
                {user.role === 'COACH' ? 'VĐV muốn được huấn luyện bởi bạn' : 'HLV đã mời bạn'}
              </span>
            </div>
            <div className="links-row__actions">
              <button
                type="button"
                className="links-button links-button--primary"
                onClick={() => run(() => linkApi.accept(l.id), 'Đã chấp nhận.')}
                disabled={isBusy}
              >
                CHẤP NHẬN
              </button>
              <button
                type="button"
                className="links-button"
                onClick={() => run(() => linkApi.reject(l.id), 'Đã từ chối.')}
                disabled={isBusy}
              >
                TỪ CHỐI
              </button>
            </div>
          </div>
        ))}
      </section>

      <section className="links-section">
        <h2 className="links-section__title">Đang chờ phản hồi ({outgoing.length})</h2>
        {outgoing.length === 0 && <p className="links-empty">Bạn chưa gửi yêu cầu nào đang chờ.</p>}
        {outgoing.map((l) => (
          <div key={l.id} className="links-row">
            <div className="links-row__info">
              <span className="links-row__name">{otherName(l)}</span>
              <span className="links-row__meta">Đã gửi, đang chờ phản hồi</span>
            </div>
            <div className="links-row__actions">
              <button
                type="button"
                className="links-button"
                onClick={() => run(() => linkApi.remove(l.id), 'Đã hủy yêu cầu.')}
                disabled={isBusy}
              >
                HỦY
              </button>
            </div>
          </div>
        ))}
      </section>

      <section className="links-section">
        <h2 className="links-section__title">
          {user.role === 'COACH' ? 'VĐV đang huấn luyện' : 'HLV đang hướng dẫn'} ({active.length})
        </h2>
        {active.length === 0 && <p className="links-empty">Chưa có liên kết nào được chấp nhận.</p>}
        {active.map((l) => (
          <div key={l.id} className="links-row">
            <div className="links-row__info">
              <span className="links-row__name">{otherName(l)}</span>
              <span className="links-row__meta">Đang liên kết</span>
            </div>
            <div className="links-row__actions">
              <button
                type="button"
                className="links-button"
                onClick={() => run(() => linkApi.remove(l.id), 'Đã hủy liên kết.')}
                disabled={isBusy}
              >
                HỦY LIÊN KẾT
              </button>
            </div>
          </div>
        ))}
      </section>
    </>
  )
}
