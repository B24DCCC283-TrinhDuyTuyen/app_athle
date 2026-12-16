import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import athleteImage from '../../assets/landingpage.jpg'
import landingImage1 from '../../assets/landingpage1.jpg'
import landingImage2 from '../../assets/landingpage2.jpg'
import landingImage4 from '../../assets/landingpage4.jpg'
import './LandingPage.css'

interface SpotlightItem {
  id: string
  title: string
  meta: string
  kicker: string
  summary: string
  coachPoint: string
  athletePoint: string
  image: string
  cropPosition: string
}

type ModalType = 'overview' | 'roles' | 'spotlight' | null

const SPOTLIGHTS: SpotlightItem[] = [
  {
    id: 'linking',
    title: 'Kết nối HLV – VĐV',
    meta: 'Liên kết 2 chiều · Xác nhận quyền',
    kicker: 'KẾT NỐI HUẤN LUYỆN',
    summary:
      'Vận động viên chủ động tìm huấn luyện viên hoặc huấn luyện viên gửi lời mời trực tiếp. Dữ liệu chỉ được chia sẻ khi cả hai bên xác nhận liên kết.',
    coachPoint: 'Quản lý danh sách VĐV phụ trách, duyệt yêu cầu và gửi lời mời đồng hành.',
    athletePoint: 'Tìm kiếm HLV phù hợp, theo dõi trạng thái lời mời và quản lý liên kết.',
    image: landingImage1,
    cropPosition: 'center center',
  },
  {
    id: 'planning',
    title: 'Kế hoạch huấn luyện',
    meta: '100m / 200m / 400m · Chu kỳ tập',
    kicker: 'GIÁO ÁN & CHU KỲ',
    summary:
      'Xây dựng giáo án tập luyện theo từng giai đoạn, chi tiết từng cự ly, số lượt, cường độ và thời gian hồi phục cho mỗi vận động viên.',
    coachPoint: 'Tạo, điều chỉnh và theo dõi lộ trình huấn luyện riêng cho từng VĐV.',
    athletePoint: 'Xem rõ mục tiêu từng tuần và nội dung tập luyện được giao mỗi ngày.',
    image: landingImage2,
    cropPosition: 'center center',
  },
  {
    id: 'sessions',
    title: 'Nhật ký buổi tập',
    meta: 'Khối lượng · Hoàn thành · Phản hồi',
    kicker: 'THEO DÕI BUỔI TẬP',
    summary:
      'Ghi nhận kết quả thực tế sau từng buổi tập để huấn luyện viên và vận động viên đánh giá đúng trạng thái thể lực.',
    coachPoint: 'Kiểm tra tiến độ hoàn thành buổi tập và ghi chú điều chỉnh kịp thời.',
    athletePoint: 'Cập nhật kết quả thực hiện, cảm nhận buổi tập và ghi chú cá nhân.',
    image: athleteImage,
    cropPosition: 'center center',
  },
  {
    id: 'records',
    title: 'Thống kê thành tích',
    meta: 'Personal Best · Tiến bộ',
    kicker: 'THÀNH TÍCH & KỶ LỤC',
    summary:
      'Lưu trữ tách biệt thành tích tập luyện và thi đấu chính thức theo chuẩn đơn vị điền kinh, giúp nhìn rõ xu hướng tiến bộ theo thời gian.',
    coachPoint: 'So sánh phong độ của từng VĐV qua các giai đoạn tập luyện và thi đấu.',
    athletePoint: 'Theo dõi lịch sử thành tích và các cột mốc kỷ lục cá nhân (PB).',
    image: landingImage4,
    cropPosition: 'center center',
  },
]

function LandingPage() {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [activeModal, setActiveModal] = useState<ModalType>(null)
  const [selectedSpotlight, setSelectedSpotlight] = useState<SpotlightItem | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveModal(null)
        setMobileMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const openSpotlightModal = (item: SpotlightItem) => {
    setSelectedSpotlight(item)
    setActiveModal('spotlight')
    setMobileMenuOpen(false)
  }

  return (
    <div className="ts-stage" id="top">
      {/* Main Frame */}
      <main className="ts-card">
        {/* Top Hero Zone (~72%) */}
        <section className="ts-hero">
          <img
            src={athleteImage}
            alt="Vận động viên điền kinh trên đường chạy"
            className="ts-hero-bg"
          />
          <div className="ts-hero-overlay" />
          <div className="ts-grain" aria-hidden="true" />

          {/* Navigation Header */}
          <header className="ts-nav">
            <Link to="/" className="ts-logo">
              ATHLETICS
            </Link>

            <nav className="ts-nav-links" aria-label="Điều hướng chính">
              <a
                href="#linking"
                onClick={(e) => {
                  e.preventDefault()
                  openSpotlightModal(SPOTLIGHTS[0])
                }}
              >
                KẾT NỐI
              </a>
              <a
                href="#planning"
                onClick={(e) => {
                  e.preventDefault()
                  openSpotlightModal(SPOTLIGHTS[1])
                }}
              >
                GIÁO ÁN
              </a>
              <a
                href="#records"
                onClick={(e) => {
                  e.preventDefault()
                  openSpotlightModal(SPOTLIGHTS[3])
                }}
              >
                THÀNH TÍCH
              </a>
              <a
                href="#roles"
                onClick={(e) => {
                  e.preventDefault()
                  setActiveModal('roles')
                }}
              >
                VAI TRÒ
              </a>
            </nav>

            <div className="ts-nav-actions">
              <Link to="/login" className="ts-nav-login">
                ĐĂNG NHẬP
              </Link>
              <Link to="/register" className="ts-btn-tickets">
                ĐĂNG KÝ
              </Link>
              <button
                type="button"
                className="ts-menu-toggle"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="ts-mobile-drawer"
              >
                {mobileMenuOpen ? '✕' : 'MENU'}
              </button>
            </div>
          </header>

          {mobileMenuOpen && (
            <nav
              id="ts-mobile-drawer"
              className="ts-mobile-menu"
              aria-label="Điều hướng trên di động"
            >
              <a
                href="#linking"
                onClick={(e) => {
                  e.preventDefault()
                  openSpotlightModal(SPOTLIGHTS[0])
                }}
              >
                KẾT NỐI HLV – VĐV
              </a>
              <a
                href="#planning"
                onClick={(e) => {
                  e.preventDefault()
                  openSpotlightModal(SPOTLIGHTS[1])
                }}
              >
                GIÁO ÁN TẬP LUYỆN
              </a>
              <a
                href="#records"
                onClick={(e) => {
                  e.preventDefault()
                  openSpotlightModal(SPOTLIGHTS[3])
                }}
              >
                THỐNG KÊ THÀNH TÍCH
              </a>
              <a
                href="#roles"
                onClick={(e) => {
                  e.preventDefault()
                  setMobileMenuOpen(false)
                  setActiveModal('roles')
                }}
              >
                VAI TRÒ HLV &amp; VĐV
              </a>
              <div className="ts-mobile-auth">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  ĐĂNG NHẬP
                </Link>
                <Link
                  to="/register"
                  className="ts-mobile-register"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  ĐĂNG KÝ
                </Link>
              </div>
            </nav>
          )}

          {/* Hero Main Grid */}
          <div className="ts-hero-body">
            <div className="ts-event-meta">
              <p className="ts-event-date">
                COACH &amp; ATHLETE
                <br />
                PLATFORM
              </p>
              <p className="ts-event-cities">GIÁO ÁN · BUỔI TẬP · THÀNH TÍCH</p>
            </div>

            <div className="ts-headline-block">
              <h1 className="ts-headline">THE TRACK BEGINS</h1>
              <p className="ts-subcopy">
                Nền tảng quản lý và phát triển thành tích điền kinh.
                <br />
                Kết nối huấn luyện viên và vận động viên trên cùng một đường chạy.
              </p>
              <div className="ts-hero-actions">
                <Link to="/register" className="ts-btn-showdown">
                  BẮT ĐẦU NGAY
                </Link>
                <button
                  type="button"
                  className="ts-btn-overview"
                  onClick={() => setActiveModal('overview')}
                >
                  TỔNG QUAN HỆ THỐNG
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Interactive Strip (~28%) */}
        <section className="ts-roster" id="features" aria-label="Các phân hệ chính">
          <div className="ts-thumbs">
            {SPOTLIGHTS.map((item) => {
              const isHighlighted = hoveredId === item.id
              const isDimmed = hoveredId !== null && hoveredId !== item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`ts-thumb-item ${isHighlighted ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''
                    }`}
                  onMouseEnter={() => setHoveredId(item.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(item.id)}
                  onBlur={() => setHoveredId(null)}
                  onClick={() => openSpotlightModal(item)}
                  aria-label={`Xem chi tiết ${item.title}`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    style={{ objectPosition: item.cropPosition }}
                  />
                </button>
              )
            })}
          </div>

          <div className="ts-roster-info">
            <ul className="ts-athlete-list">
              {SPOTLIGHTS.map((item) => {
                const isHighlighted = hoveredId === item.id
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`ts-athlete-name ${isHighlighted ? 'is-active' : ''}`}
                      onMouseEnter={() => setHoveredId(item.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(item.id)}
                      onBlur={() => setHoveredId(null)}
                      onClick={() => openSpotlightModal(item)}
                    >
                      <span>{item.title}</span>
                      {isHighlighted && <span className="ts-athlete-stat">{item.meta}</span>}
                    </button>
                  </li>
                )
              })}
            </ul>

            <div className="ts-roster-footer">
              <button
                type="button"
                className="ts-link-muted"
                onClick={() => setActiveModal('roles')}
              >
                + PHÂN QUYỀN HLV &amp; VĐV
              </button>
              <Link to="/login" className="ts-link-bold">
                ĐĂNG NHẬP HỆ THỐNG
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="ts-footer" aria-label="Thông tin cuối trang">
        <div className="ts-footer-grid">
          <div className="ts-footer-brand">
            <Link to="/" className="ts-logo">
              ATHLETICS
            </Link>
            <p className="ts-footer-desc">
              Nền tảng quản lý huấn luyện và phát triển thành tích điền kinh, kết nối Huấn luyện
              viên và Vận động viên trên cùng một hệ thống.
            </p>
          </div>

          <div className="ts-footer-col">
            <h3 className="ts-footer-heading">PHÂN HỆ</h3>
            <ul>
              {SPOTLIGHTS.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => openSpotlightModal(item)}>
                    {item.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="ts-footer-col">
            <h3 className="ts-footer-heading">TRUY CẬP</h3>
            <ul>
              <li>
                <Link to="/login">Đăng nhập</Link>
              </li>
              <li>
                <Link to="/register">Đăng ký tài khoản</Link>
              </li>
              <li>
                <button type="button" onClick={() => setActiveModal('roles')}>
                  Vai trò HLV &amp; VĐV
                </button>
              </li>
              <li>
                <button type="button" onClick={() => setActiveModal('overview')}>
                  Tổng quan hệ thống
                </button>
              </li>
            </ul>
          </div>

          <div className="ts-footer-col">
            <h3 className="ts-footer-heading">HỆ THỐNG</h3>
            <ul className="ts-footer-meta">
              <li>Athletics Management</li>
              <li>Coach &amp; Athlete Platform</li>
              <li>Track &amp; Field · 2026</li>
              <li>
                <a href="#top" className="ts-footer-top">
                  ↑ LÊN ĐẦU TRANG
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="ts-stage-footer">
          <span>ATHLETICS MANAGEMENT</span>
          <span>TRACK &amp; FIELD SYSTEM</span>
          <span>© 2026 EDITION</span>
        </div>
      </footer>

      {/* Interactive Modal */}
      {activeModal && (
        <div
          className="ts-modal-backdrop"
          onClick={() => setActiveModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="ts-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ts-modal-header">
              <span className="ts-modal-kicker">
                {activeModal === 'overview' && 'SYSTEM OVERVIEW'}
                {activeModal === 'roles' && 'COACH & ATHLETE ROLES'}
                {activeModal === 'spotlight' && selectedSpotlight?.kicker}
              </span>
              <button
                type="button"
                className="ts-modal-close"
                onClick={() => setActiveModal(null)}
                aria-label="Đóng hộp thoại"
              >
                ✕
              </button>
            </div>

            {activeModal === 'overview' && (
              <div className="ts-modal-body">
                <h2 className="ts-modal-title">ATHLETICS MANAGEMENT</h2>
                <div className="ts-video-placeholder">
                  <img src={athleteImage} alt="Đường chạy điền kinh" />
                  <span className="ts-video-caption">
                    HUẤN LUYỆN VIÊN · VẬN ĐỘNG VIÊN · THÀNH TÍCH
                  </span>
                </div>
                <p className="ts-modal-desc">
                  Một không gian tập trung để quản lý liên kết HLV – VĐV, thiết lập kế hoạch tập
                  luyện, ghi nhận buổi tập hàng ngày và theo dõi tiến bộ thành tích.
                </p>
                <Link
                  to="/register"
                  className="ts-btn-primary-dark"
                  onClick={() => setActiveModal(null)}
                >
                  TẠO TÀI KHOẢN NGAY
                </Link>
              </div>
            )}

            {activeModal === 'roles' && (
              <div className="ts-modal-body">
                <h2 className="ts-modal-title">HAI VAI TRÒ CHUYÊN BIỆT</h2>
                <ul className="ts-schedule-list">
                  <li>
                    <strong>HUẤN LUYỆN VIÊN (COACH)</strong> — Quản lý VĐV đã liên kết, gửi/duyệt
                    lời mời, lập giáo án và theo dõi phong độ nhóm.
                  </li>
                  <li>
                    <strong>VẬN ĐỘNG VIÊN (ATHLETE)</strong> — Tìm HLV, xác nhận liên kết, xem lịch
                    tập được giao và cập nhật thành tích cá nhân.
                  </li>
                  <li>
                    <strong>BẢO MẬT DỮ LIỆU</strong> — Dữ liệu tập luyện chỉ được chia sẻ khi hai
                    bên đã thiết lập liên kết hợp lệ.
                  </li>
                </ul>
                <div style={{ marginTop: '20px' }}>
                  <Link
                    to="/register"
                    className="ts-btn-primary-dark"
                    onClick={() => setActiveModal(null)}
                  >
                    CHỌN VAI TRÒ &amp; ĐĂNG KÝ
                  </Link>
                </div>
              </div>
            )}

            {activeModal === 'spotlight' && selectedSpotlight && (
              <div className="ts-modal-body">
                <div className="ts-athlete-modal">
                  <img
                    src={selectedSpotlight.image}
                    alt={selectedSpotlight.title}
                    className="ts-athlete-modal-img"
                    style={{ objectPosition: selectedSpotlight.cropPosition }}
                  />
                  <div>
                    <h2 className="ts-modal-title">{selectedSpotlight.title.toUpperCase()}</h2>
                    <p className="ts-modal-desc" style={{ marginBottom: 0 }}>
                      {selectedSpotlight.summary}
                    </p>
                  </div>
                </div>
                <ul className="ts-schedule-list" style={{ marginTop: '18px' }}>
                  <li>
                    <strong>HLV:</strong> {selectedSpotlight.coachPoint}
                  </li>
                  <li>
                    <strong>VĐV:</strong> {selectedSpotlight.athletePoint}
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default LandingPage
