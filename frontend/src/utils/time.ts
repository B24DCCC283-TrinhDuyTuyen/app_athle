// Thời gian thi đấu lưu ở backend bằng mili giây. Hàm dưới đây đổi qua lại với dạng mm:ss.cc để người dùng nhập và đọc.

// 135230 -> "02:15.23"
export function formatTime(ms: number): string {
  const minutes = Math.floor(ms / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  const centiseconds = Math.floor((ms % 1000) / 10)

  return `${pad(minutes)}:${pad(seconds)}.${pad(centiseconds)}`
}

// Nhận "02:15.23", "15.23" hoặc "15" rồi đổi ra mili giây. Trả về null nếu sai định dạng.
export function parseTime(input: string): number | null {
  const match = /^(?:(\d{1,2}):)?(\d{1,2})(?:\.(\d{1,3}))?$/.exec(input.trim())
  if (!match) return null

  const minutes = match[1] ? Number(match[1]) : 0
  const seconds = Number(match[2])
  if (seconds >= 60) return null

  const fraction = match[3] ? Number(match[3].padEnd(3, '0')) : 0
  const total = minutes * 60000 + seconds * 1000 + fraction

  return total > 0 ? total : null
}

// Ngày hôm nay theo giờ địa phương, dạng yyyy-mm-dd (không dùng toISOString vì nó tính theo UTC)
export function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}
