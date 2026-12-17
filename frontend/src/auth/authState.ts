import { createContext } from 'react'
import type { LoginPayload, RegisterPayload, User } from '../api/authApi'

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

export interface AuthContextValue {
    user: User | null
    status: AuthStatus
    login: (payload: LoginPayload) => Promise<User>
    register: (payload: RegisterPayload) => Promise<User>
    logout: () => Promise<void>
}

// Tách khỏi file component để react-refresh hoạt động đúng
export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
