import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '../../api/apiClient'
import { useAuth } from '../../auth/useAuth'
import athleteImage from '../../assets/landingpage.jpg'
import './Auth.css'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setInfoMessage('')

    const trimmedUsername = username.trim()
    if (!trimmedUsername) {
      setError('Vui lòng nhập tên đăng nhập.')
      return
    }

    if (!password) {
      setError('Vui lòng nhập mật khẩu.')
      return
    }

    setIsSubmitting(true)
    try {
      await login({ username: trimmedUsername, password })
      // Quay lại trang người dùng định vào trước đó, nếu có
      const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'
      navigate(from, { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể kết nối tới máy chủ.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-stage">
      <section className="auth-card" aria-label="Đăng nhập hệ thống">
        <aside className="auth-aside">
          <img
            src={athleteImage}
            alt="Vận động viên điền kinh trên đường chạy"
            className="auth-aside-bg"
          />
          <div className="auth-aside-overlay" />
          <div className="auth-aside-grain" aria-hidden="true" />

          <div className="auth-aside-top">
            <Link to="/" className="auth-brand">
              ATHLETICS</Link>
            <Link to="/" className="auth-back-link">
              TRANG CHỦ
            </Link>
          </div>

          <div className="auth-aside-body">
            <h1>
              TRỞ LẠI
              <br />
              ĐƯỜNG CHẠY.
            </h1>
            <p>
              Đăng nhập để tiếp tục theo dõi giáo án, kết nối huấn luyện viên – vận động viên và
              cập nhật thành tích luyện tập.
            </p>
          </div>

          <div className="auth-aside-footer">
            <div className="auth-tags">
              <span>COACH</span>
              <span>ATHLETE</span>
              <span>PERFORMANCE</span>
            </div>
          </div>
        </aside>

        <div className="auth-form-panel">
          <header className="auth-form-header">
            <h2>Đăng nhập</h2>
            <p>Sử dụng tên đăng nhập và mật khẩu tài khoản của bạn.</p>
          </header>

          {error && (
            <div className="auth-alert auth-alert-error" role="alert">
              {error}
            </div>
          )}

          {infoMessage && (
            <div className="auth-alert auth-alert-info" role="status">
              {infoMessage}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="login-username">Tên đăng nhập</label>
              <input
                id="login-username"
                name="username"
                type="text"
                placeholder="Nhập tên đăng nhập"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Mật khẩu</label>
              <div className="auth-input-wrap">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Nhập mật khẩu"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={isSubmitting}
                  required
                />
                <button
                  type="button"
                  className="auth-toggle-password"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-pressed={showPassword}
                >
                  {showPassword ? 'Ẩn' : 'Hiện'}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={isSubmitting}>
              {isSubmitting ? 'ĐANG XỬ LÝ...' : 'ĐĂNG NHẬP'}
            </button>
          </form>

          <p className="auth-switch">
            Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link>
          </p>
        </div>
      </section>

      <footer className="auth-stage-footer">
        <span>ATHLETICS MANAGEMENT SYSTEM</span>
      </footer>
    </main>
  )
}

export default Login
