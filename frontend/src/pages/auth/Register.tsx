import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../../api/apiClient'
import { useAuth } from '../../auth/AuthContext'
import athleteImage from '../../assets/landingpage.jpg'
import './Auth.css'

type AccountRole = 'ATHLETE' | 'COACH'

interface FormErrors {
  fullName?: string
  username?: string
  email?: string
  password?: string
  confirmPassword?: string
}

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,50}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Register() {
  const [role, setRole] = useState<AccountRole>('ATHLETE')
  const [fullName, setFullName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({})
  const [formError, setFormError] = useState('')
  const navigate = useNavigate()
  const { register } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validate = (): FormErrors => {
    const errors: FormErrors = {}
    const trimmedFullName = fullName.trim()
    const trimmedUsername = username.trim()
    const trimmedEmail = email.trim()

    if (trimmedFullName.length < 2) {
      errors.fullName = 'Họ và tên cần có ít nhất 2 ký tự.'
    }

    if (!USERNAME_PATTERN.test(trimmedUsername)) {
      errors.username =
        'Tên đăng nhập dài 3–50 ký tự, chỉ gồm chữ, số và ký tự (., _, -), không có khoảng trắng.'
    }

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Vui lòng nhập địa chỉ email hợp lệ.'
    }

    if (password.length < 8) {
      errors.password = 'Mật khẩu phải có ít nhất 8 ký tự.'
    }

    if (confirmPassword !== password) {
      errors.confirmPassword = 'Mật khẩu xác nhận không khớp.'
    }

    return errors
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')

    const errors = validate()
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      setFormError('Vui lòng kiểm tra lại các trường thông tin bên dưới.')
      return
    }

    setIsSubmitting(true)
    try {
      await register({
        fullName: fullName.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
        role,
      })
      // Đăng ký xong thì chuyển sang trang đăng nhập
      navigate('/login', { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        // Gắn lỗi trùng vào đúng trường: username hoặc email
        setFieldErrors((prev) => ({
          ...prev,
          username: err.message.includes('Tên đăng nhập') ? err.message : undefined,
          email: err.message.includes('Email') ? err.message : undefined,
        }))
      }
      setFormError(err instanceof ApiError ? err.message : 'Không thể kết nối tới máy chủ.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-stage">
      <section className="auth-card" aria-label="Đăng ký tài khoản">
        <aside className="auth-aside">
          <img
            src={athleteImage}
            alt="Vận động viên điền kinh chuẩn bị xuất phát"
            className="auth-aside-bg"
          />
          <div className="auth-aside-overlay" />
          <div className="auth-aside-grain" aria-hidden="true" />

          <div className="auth-aside-top">
            <Link to="/" className="auth-brand">
              ATHLETICS<span className="auth-brand-dot">.</span>
            </Link>
            <Link to="/" className="auth-back-link">
              TRANG CHỦ
            </Link>
          </div>

          <div className="auth-aside-body">
            <span className="auth-kicker">02 / CREATE ACCOUNT</span>
            <h1>
              BẮT ĐẦU
              <br />
              CHẶNG ĐƯỜNG MỚI.
            </h1>
            <p>
              Chọn đúng vai trò Huấn luyện viên hoặc Vận động viên để sử dụng không gian làm việc
              và kết nối huấn luyện chuyên biệt.
            </p>
          </div>

          <div className="auth-aside-footer">
            <div className="auth-tags">
              <span>{role === 'COACH' ? 'ROLE: COACH' : 'ROLE: ATHLETE'}</span>
              <span>TRACK &amp; FIELD</span>
            </div>
          </div>
        </aside>

        <div className="auth-form-panel">
          <header className="auth-form-header">
            <h2>Đăng ký tài khoản</h2>
            <p>Chọn vai trò và điền đầy đủ thông tin cá nhân của bạn.</p>
          </header>

          {formError && (
            <div className="auth-alert auth-alert-error" role="alert">
              {formError}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label>Loại tài khoản</label>
              <div className="auth-role-grid" role="radiogroup" aria-label="Chọn vai trò">
                <button
                  type="button"
                  role="radio"
                  aria-checked={role === 'ATHLETE'}
                  className={`auth-role-option ${role === 'ATHLETE' ? 'is-selected' : ''}`}
                  onClick={() => setRole('ATHLETE')}
                >
                  <strong>Vận động viên</strong>
                  <span>Nhận lịch tập, gửi yêu cầu liên kết và theo dõi thành tích.</span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={role === 'COACH'}
                  className={`auth-role-option ${role === 'COACH' ? 'is-selected' : ''}`}
                  onClick={() => setRole('COACH')}
                >
                  <strong>Huấn luyện viên</strong>
                  <span>Quản lý VĐV, xây dựng giáo án và duyệt yêu cầu liên kết.</span>
                </button>
              </div>
            </div>

            <div className="auth-field-row">
              <div className={`auth-field ${fieldErrors.fullName ? 'has-error' : ''}`}>
                <label htmlFor="register-fullName">Họ và tên</label>
                <input
                  id="register-fullName"
                  name="fullName"
                  type="text"
                  placeholder="Ví dụ: Nguyễn Văn A"
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.fullName && (
                  <span className="auth-field-error">{fieldErrors.fullName}</span>
                )}
              </div>

              <div className={`auth-field ${fieldErrors.username ? 'has-error' : ''}`}>
                <label htmlFor="register-username">Tên đăng nhập</label>
                <input
                  id="register-username"
                  name="username"
                  type="text"
                  placeholder="vd: nguyenvana"
                  autoComplete="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  disabled={isSubmitting}
                  required
                />
                {fieldErrors.username && (
                  <span className="auth-field-error">{fieldErrors.username}</span>
                )}
              </div>
            </div>

            <div className={`auth-field ${fieldErrors.email ? 'has-error' : ''}`}>
              <label htmlFor="register-email">Email</label>
              <input
                id="register-email"
                name="email"
                type="email"
                placeholder="email@example.com"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubmitting}
                required
              />
              {fieldErrors.email ? (
                <span className="auth-field-error">{fieldErrors.email}</span>
              ) : (
                <span className="auth-field-hint">
                  Dùng để liên hệ và hỗ trợ khôi phục mật khẩu khi cần.
                </span>
              )}
            </div>

            <div className="auth-field-row">
              <div className={`auth-field ${fieldErrors.password ? 'has-error' : ''}`}>
                <label htmlFor="register-password">Mật khẩu</label>
                <div className="auth-input-wrap">
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Tối thiểu 8 ký tự"
                    autoComplete="new-password"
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
                {fieldErrors.password && (
                  <span className="auth-field-error">{fieldErrors.password}</span>
                )}
              </div>

              <div className={`auth-field ${fieldErrors.confirmPassword ? 'has-error' : ''}`}>
                <label htmlFor="register-confirmPassword">Xác nhận mật khẩu</label>
                <div className="auth-input-wrap">
                  <input
                    id="register-confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Nhập lại mật khẩu"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    disabled={isSubmitting}
                    required
                  />
                  <button
                    type="button"
                    className="auth-toggle-password"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-pressed={showConfirmPassword}
                  >
                    {showConfirmPassword ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <span className="auth-field-error">{fieldErrors.confirmPassword}</span>
                )}
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={isSubmitting}>
              {isSubmitting ? 'ĐANG XỬ LÝ...' : 'TẠO TÀI KHOẢN'}
            </button>
          </form>

          <p className="auth-switch">
            Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
          </p>
        </div>
      </section>

      <footer className="auth-stage-footer">
        <span>ATHLETICS MANAGEMENT SYSTEM</span>
        <span>COACH · ATHLETE · REGISTRATION</span>
      </footer>
    </main>
  )
}

export default Register
