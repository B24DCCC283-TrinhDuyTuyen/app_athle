import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/apiClient'
import { userApi } from '../../api/userApi'
import { useAuth } from '../../auth/useAuth'
import './ProfilePage.css'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()

  // Form được khởi tạo từ user đang đăng nhập. ProtectedRoute đảm bảo user đã có.
  const [fullName, setFullName] = useState(user?.fullName ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  if (!user) return null

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setIsSaving(true)

    try {
      const updated = await userApi.updateProfile({ fullName, email })
      updateUser(updated)
      setFullName(updated.fullName)
      setEmail(updated.email)
      setSuccess('Đã lưu hồ sơ.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Không thể kết nối tới máy chủ.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <h1 className="app-page-title">Hồ sơ cá nhân</h1>
      <p className="app-page-sub">Tên đăng nhập và vai trò không thể thay đổi tại đây.</p>

      <form className="profile-form" onSubmit={handleSubmit}>
        <label className="profile-field">
          <span>TÊN ĐĂNG NHẬP</span>
          <input value={user.username} disabled />
        </label>

        <label className="profile-field">
          <span>VAI TRÒ</span>
          <input value={user.role === 'COACH' ? 'Huấn luyện viên' : 'Vận động viên'} disabled />
        </label>

        <label className="profile-field">
          <span>HỌ VÀ TÊN</span>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            maxLength={100}
            required
          />
        </label>

        <label className="profile-field">
          <span>EMAIL</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            maxLength={100}
            required
          />
        </label>

        {error && <p className="profile-message profile-message--error">{error}</p>}
        {success && <p className="profile-message profile-message--success">{success}</p>}

        <button type="submit" className="profile-submit" disabled={isSaving}>
          {isSaving ? 'ĐANG LƯU...' : 'LƯU THAY ĐỔI'}
        </button>
      </form>
    </>
  )
}
