// Chuyển chuỗi thời gian từ API thành ngày dạng dd/mm/yyyy theo giờ Việt Nam
export function formatDate(iso: string | null): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('vi-VN')
}
