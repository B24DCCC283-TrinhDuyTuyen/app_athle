const API_BASE_URL = 'http://localhost:8080'

export class ApiError extends Error {
    status: number

    constructor(status: number, message: string) {
        super(message)
        this.status = status
    }
}

// Đọc giá trị một cookie theo tên, trả về undefined nếu không có
function getCookie(name: string): string | undefined {
    const row = document.cookie
        .split('; ')
        .find((item) => item.startsWith(`${name}=`))

    return row ? decodeURIComponent(row.split('=')[1]) : undefined
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
    const method = (options.method ?? 'GET').toUpperCase()
    const headers = new Headers(options.headers)

    // Nếu có body mà chưa đặt Content-Type thì mặc định là JSON
    if (options.body !== undefined && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json')
    }

    // Các method thay đổi dữ liệu cần gửi token CSRF
    if (method !== 'GET' && method !== 'HEAD') {
        const csrfToken = getCookie('XSRF-TOKEN')
        if (csrfToken) {
            headers.set('X-XSRF-TOKEN', csrfToken)
        }
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        method,
        headers,
        credentials: 'include',
    })

    if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new ApiError(response.status, data?.message ?? `Lỗi ${response.status}`)
    }

    // Response rỗng (204, hoặc 201 không có body) không được gọi response.json().
    // Đọc text trước, rồi parse nếu có nội dung.
    const text = await response.text()
    return (text ? JSON.parse(text) : undefined) as T
}