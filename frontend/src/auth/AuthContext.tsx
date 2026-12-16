import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react'
import {
    authApi,
    type LoginPayload,
    type RegisterPayload,
    type User,
} from '../api/authApi'

type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

interface AuthContextValue {
    user: User | null
    status: AuthStatus
    login: (payload: LoginPayload) => Promise<User>
    register: (payload: RegisterPayload) => Promise<User>
    logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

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

    const register = useCallback(
        (payload: RegisterPayload) => authApi.register(payload),
        []
    )

    const logout = useCallback(async () => {
        await authApi.logout()
        setUser(null)
        setStatus('anonymous')
    }, [])

    const value = useMemo(
        () => ({ user, status, login, register, logout }),
        [user, status, login, register, logout]
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth phải được dùng bên trong AuthProvider')
    }
    return context
}