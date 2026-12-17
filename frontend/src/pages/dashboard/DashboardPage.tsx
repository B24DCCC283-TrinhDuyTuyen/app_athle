import { useEffect, useState } from 'react'
import { ApiError } from '../../api/apiClient'
import { dashboardApi, type DashboardSummary } from '../../api/dashboardApi'
import { useAuth } from '../../auth/useAuth'
import './DashboardPage.css'

export default function DashboardPage() {
  const { user } = useAuth()
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Cờ này bảo vệ việc setState khi trang đã bị rời đi trước khi API trả về
    let cancelled = false

    dashboardApi
      .summary()
      .then((data) => {
        if (!cancelled) setSummary(data)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Không thể tải số liệu.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Mọi hook phải được gọi trước dòng return sớm này
  if (!user) return null

  return (
    <>
      <h1 className="app-page-title">Xin chào, {user.fullName}</h1>
      <p className="app-page-sub">Tổng quan hoạt động của bạn.</p>

      {error && <p className="dashboard-error">{error}</p>}

      {!summary && !error && <p className="app-page-sub">Đang tải số liệu...</p>}

      {summary && (
        <div className="stat-card">
          <span className="stat-card__value">{summary.linkedCount}</span>
          <span className="stat-card__label">
            {summary.role === 'COACH' ? 'VĐV đang liên kết' : 'HLV đang liên kết'}
          </span>
        </div>
      )}
    </>
  )
}
