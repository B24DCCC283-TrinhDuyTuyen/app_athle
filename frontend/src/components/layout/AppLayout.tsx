import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import type { Role } from '../../api/authApi'
import { useAuth } from '../../auth/useAuth'
import './AppLayout.css'

const ROLE_LABEL: Record<Role, string> = {
    COACH: 'HUẤN LUYỆN VIÊN',
    ATHLETE: 'VẬN ĐỘNG VIÊN',
}

// Menu khác nhau theo vai trò. Mục chung (Tổng quan, Liên kết, Hồ sơ) xuất hiện ở cả hai.
const NAV_ITEMS: Record<Role, { to: string; label: string }[]> = {
    COACH: [
        { to: '/dashboard', label: 'Tổng quan' },
        { to: '/coach/athletes', label: 'VĐV của tôi' },
        { to: '/training', label: 'Kế hoạch tập' },
        { to: '/coach/performance', label: 'Thành tích VĐV' },
        { to: '/links', label: 'Liên kết' },
        { to: '/profile', label: 'Hồ sơ cá nhân' },
    ],
    ATHLETE: [
        { to: '/dashboard', label: 'Tổng quan' },
        { to: '/athlete/coaches', label: 'HLV của tôi' },
        { to: '/training', label: 'Kế hoạch tập' },
        { to: '/performance', label: 'Thành tích' },
        { to: '/links', label: 'Liên kết' },
        { to: '/profile', label: 'Hồ sơ cá nhân' },
    ],
}

// Khung chung cho mọi trang sau đăng nhập: sidebar bên trái, nội dung bên phải
export default function AppLayout() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    async function handleLogout() {
        await logout()
        navigate('/login', { replace: true })
    }

    const items = user ? NAV_ITEMS[user.role] : []

    return (
        <div className="app-layout">
            <aside className="app-sidebar">
                <div className="app-sidebar__brand">ATHLETICS</div>

                <nav className="app-sidebar__nav">
                    {items.map((item) => (
                        <NavLink key={item.to} to={item.to} className="app-sidebar__link">
                            {item.label}
                        </NavLink>
                    ))}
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
