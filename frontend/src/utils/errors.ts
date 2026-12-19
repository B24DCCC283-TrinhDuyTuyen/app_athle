import { ApiError } from '../api/apiClient'

// Lấy thông báo lỗi để hiển thị cho người dùng
export function errorMessage(err: unknown): string {
  return err instanceof ApiError ? err.message : 'Không thể kết nối tới máy chủ.'
}
