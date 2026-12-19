import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import type { Role } from '../api/authApi'
import { useAuth } from './useAuth'

interface ProtectedRouteProps {
    children: ReactNode
    allowedRoles?: Role[]
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
    const { user, status } = useAuth()
    const location = useLocation()

    // Đang kiểm tra phiên sau F5: chưa được quyết định gì, chưa chuyển hướng
    if (status === 'loading') {
        return <p>Đang kiểm tra đăng nhập...</p>
    }

    // Chưa đăng nhập: chuyển về /login và nhớ trang định vào
    if (!user) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />
    }

    // Đã đăng nhập nhưng sai vai trò: về trang chủ
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />
    }

    return <>{children}</>
}