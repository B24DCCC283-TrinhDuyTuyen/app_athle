import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import './AppLayout.css'

const ROLE_LABEL: Record<'COACH' | 'ATHLETE', string> = {
    COACH: 'HUẤN LUYỆN VIÊN',
    ATHLETE: 'VẬN ĐỘNG VIÊN',
}

// Khung chung cho mọi trang sau đăng nhập: sidebar bên trái, nội dung bên phải
export default function AppLayout() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    async function handleLogout() {
        await logout()
        navigate('/login', { replace: true })
    }

    return (
        <div className="app-layout">
            <aside className="app-sidebar">
                <div className="app-sidebar__brand">ATHLETICS</div>

                <nav className="app-sidebar__nav">
                    <NavLink to="/dashboard" className="app-sidebar__link">
                        Tổng quan
                    </NavLink>
                    <NavLink to="/links" className="app-sidebar__link">
                        Liên kết
                    </NavLink>
                    <NavLink to="/profile" className="app-sidebar__link">
                        Hồ sơ cá nhân
                    </NavLink>
                </nav>

                {user && (
                    <div className="app-sidebar__footer">
                        <div className="app-sidebar__user">{user.fullName}</div>
                        <div className="app-sidebar__role">{ROLE_LABEL[user.role]}</div>
                        <button type="button" className="app-sidebar__logout" onClick={handleLogout}>
                            ĐĂNG XUẤT
                        </button>
                    </div>
                )}
            </aside>

            <main className="app-content">
                <Outlet />
            </main>
        </div>
    )
}
