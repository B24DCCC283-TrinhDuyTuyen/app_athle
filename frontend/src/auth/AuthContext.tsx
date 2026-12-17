import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi, type LoginPayload, type RegisterPayload, type User } from '../api/authApi'
import { AuthContext, type AuthStatus } from './authState'

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [status, setStatus] = useState<AuthStatus>('loading')

    // Khi app mở: lấy token CSRF rồi hỏi backend xem phiên còn hợp lệ không
    // Đây là cách giữ đăng nhập sau khi F5
    useEffect(() => {
        let cancelled = false

        async function restoreSession() {
            try {
                await authApi.csrf()
                const me = await authApi.me()
                if (!cancelled) {
                    setUser(me)
                    setStatus('authenticated')
                }
            } catch {
                // 401 nghĩa là chưa đăng nhập, không phải lỗi thật
                if (!cancelled) {
                    setUser(null)
                    setStatus('anonymous')
                }
            }
        }

        restoreSession()
        return () => {
            cancelled = true
        }
    }, [])

    const login = useCallback(async (payload: LoginPayload) => {
        const me = await authApi.login(payload)
        setUser(me)
        setStatus('authenticated')
        return me
    }, [])

    const register = useCallback((payload: RegisterPayload) => authApi.register(payload), [])

    const logout = useCallback(async () => {
        await authApi.logout()
        setUser(null)
        setStatus('anonymous')
    }, [])

    const updateUser = useCallback((updated: User) => {
        setUser(updated)
    }, [])

    const value = useMemo(
        () => ({ user, status, login, register, logout, updateUser }),
        [user, status, login, register, logout, updateUser]
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
