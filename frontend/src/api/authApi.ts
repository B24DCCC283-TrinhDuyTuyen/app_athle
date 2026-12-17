import { apiFetch } from './apiClient'

// Khớp với enum Role ở backend
export type Role = 'COACH' | 'ATHLETE'

// Khớp với UserResponse ở backend
export interface User {
    id: number
    username: string
    fullName: string
    email: string
    role: Role
}

// Khớp với RegisterRequest ở backend
// Đăng ký công khai chỉ tạo VĐV, nên không gửi role
export interface RegisterPayload {
    fullName: string
    username: string
    email: string
    password: string
}

// Khớp với LoginRequest ở backend
export interface LoginPayload {
    username: string
    password: string
}

export const authApi = {
    // Gọi để backend tạo cookie XSRF-TOKEN trước các request ghi dữ liệu
    csrf: () => apiFetch<void>('/api/auth/csrf'),

    register: (payload: RegisterPayload) =>
        apiFetch<User>('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),

    login: (payload: LoginPayload) =>
        apiFetch<User>('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),

    logout: () => apiFetch<void>('/api/auth/logout', { method: 'POST' }),

    me: () => apiFetch<User>('/api/auth/me'),
}