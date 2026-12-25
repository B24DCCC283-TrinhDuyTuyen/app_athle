import { BrowserRouter, Route, Routes } from 'react-router-dom'

import LandingPage from './pages/home/LandingPage'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import DashboardPage from './pages/dashboard/DashboardPage'
import ProfilePage from './pages/profile/ProfilePage'
import LinksPage from './pages/links/LinksPage'
import AthletesPage from './pages/coach/AthletesPage'
import CoachesPage from './pages/athlete/CoachesPage'
import PlansPage from './pages/training/PlansPage'
import PlanDetailPage from './pages/training/PlanDetailPage'
import PerformancePage from './pages/performance/PerformancePage'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './auth/ProtectedRoute'
import { AuthProvider } from './auth/AuthContext'
import NotFoundPage from './pages/NotFoundPage'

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

            {/* Kế hoạch tập: HLV lập và theo dõi, VĐV xem và đánh dấu buổi tập */}
            <Route path="/training" element={<PlansPage />} />
            <Route path="/training/:planId" element={<PlanDetailPage />} />

            {/* Thành tích: VĐV ghi của mình, HLV xem của VĐV đã liên kết */}
            <Route
              path="/performance"
              element={
                <ProtectedRoute allowedRoles={['ATHLETE']}>
                  <PerformancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/coach/performance"
              element={
                <ProtectedRoute allowedRoles={['COACH']}>
                  <PerformancePage />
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
