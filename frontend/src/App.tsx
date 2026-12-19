import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'

import LandingPage from './pages/home/LandingPage'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import DashboardPage from './pages/dashboard/DashboardPage'
import ProfilePage from './pages/profile/ProfilePage'
import LinksPage from './pages/links/LinksPage'
import AthletesPage from './pages/coach/AthletesPage'
import CoachesPage from './pages/athlete/CoachesPage'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './auth/ProtectedRoute'
import { AuthProvider } from './auth/AuthContext'
function NotFoundPage() {
  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: '#141414',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        textAlign: 'center',
        gap: '16px',
      }}
    >
      <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.14em', color: '#e5391a' }}>
        404 — NOT FOUND
      </span>
      <h1 style={{ margin: 0, fontSize: '36px', fontWeight: 900, fontStyle: 'italic' }}>
        KHÔNG TÌM THẤY TRANG.
      </h1>
      <p style={{ margin: 0, color: '#a3a3a3', fontSize: '14px' }}>
        Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi.
      </p>
      <Link
        to="/"
        style={{
          marginTop: '8px',
          padding: '12px 22px',
          backgroundColor: '#ffffff',
          color: '#0a0a0a',
          fontSize: '11px',
          fontWeight: 800,
          letterSpacing: '0.08em',
          textDecoration: 'none',
        }}
      >
        ← VỀ TRANG CHỦ
      </Link>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Mọi trang trong khung app đều yêu cầu đăng nhập */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/links" element={<LinksPage />} />

            {/* Chỉ HLV vào được trang VĐV của tôi */}
            <Route
              path="/coach/athletes"
              element={
                <ProtectedRoute allowedRoles={['COACH']}>
                  <AthletesPage />
                </ProtectedRoute>
              }
            />

            {/* Chỉ VĐV vào được trang HLV của tôi */}
            <Route
              path="/athlete/coaches"
              element={
                <ProtectedRoute allowedRoles={['ATHLETE']}>
                  <CoachesPage />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
