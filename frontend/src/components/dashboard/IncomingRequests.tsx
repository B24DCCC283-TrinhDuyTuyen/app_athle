import './dashboard.css'

export interface RequestItem {
  id: number
  name: string
  meta: string
}

// Danh sách yêu cầu đang chờ, có nút chấp nhận và từ chối ngay trên trang tổng quan
export default function IncomingRequests({
  items,
  busy,
  emptyText,
  onAccept,
  onReject,
}: {
  items: RequestItem[]
  busy: boolean
  emptyText: string
  onAccept: (id: number) => void
  onReject: (id: number) => void
}) {
  if (items.length === 0) {
    return <p className="app-page-sub">{emptyText}</p>
  }

  return (
    <div>
      {items.map((item) => (
        <div key={item.id} className="request-row">
          <div className="request-row__info">
            <span className="request-row__name">{item.name}</span>
            <span className="request-row__meta">{item.meta}</span>
          </div>
          <div className="request-row__actions">
            <button
              type="button"
              className="request-button request-button--primary"
              onClick={() => onAccept(item.id)}
              disabled={busy}
            >
              Chấp nhận
            </button>
            <button
              type="button"
              className="request-button"
              onClick={() => onReject(item.id)}
              disabled={busy}
            >
              Từ chối
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
