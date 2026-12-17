import { apiFetch } from './apiClient'
import type { User } from './authApi'

// Khớp với UpdateProfileRequest ở backend
export interface UpdateProfilePayload {
    fullName: string
    email: string
}

export const userApi = {
    // PUT /api/users/me: chỉ sửa được tài khoản đang đăng nhập
    updateProfile: (payload: UpdateProfilePayload) =>
        apiFetch<User>('/api/users/me', {
            method: 'PUT',
            body: JSON.stringify(payload),
        }),
}
