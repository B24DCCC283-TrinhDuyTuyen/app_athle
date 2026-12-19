import './dashboard.css'

// Một ô số liệu: số lớn ở trên, nhãn mô tả ở dưới
export default function StatCard({ value, label }: { value: number; label: string }) {
  return (
    <div className="stat-card">
      <span className="stat-card__value">{value}</span>
      <span className="stat-card__label">{label}</span>
    </div>
  )
}
