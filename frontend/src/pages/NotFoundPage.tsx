import { Link } from 'react-router-dom'
import './NotFoundPage.css'

export default function NotFoundPage() {
  return (
    <main className="notfound">
      <span className="notfound__code">Lỗi 404</span>
      <h1 className="notfound__title">Không tìm thấy trang</h1>
      <p className="notfound__text">
        Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi.
      </p>
      <Link to="/" className="notfound__button">
        Về trang chủ
      </Link>
    </main>
  )
}
