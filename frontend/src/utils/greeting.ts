// Lời chào theo giờ trong ngày
export function greetingFor(date: Date): string {
  const hour = date.getHours()
  if (hour < 12) return 'Chào buổi sáng'
  if (hour < 18) return 'Chào buổi chiều'
  return 'Chào buổi tối'
}

// Ngày hôm nay, ví dụ "Thứ bảy, 19 tháng 12, 2026"
export function todayLabel(date: Date): string {
  return date.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
