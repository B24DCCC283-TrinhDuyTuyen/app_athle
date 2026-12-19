import { useEffect, useState } from 'react'
import { ApiError } from '../api/apiClient'
import { linkApi, type Link } from '../api/linkApi'

// Tải danh sách liên kết của người đang đăng nhập. Mỗi lần reloadKey đổi, dữ liệu được tải lại.
export function useLinks(reloadKey = 0) {
  const [links, setLinks] = useState<Link[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    linkApi
      .list()
      .then((data) => {
        if (cancelled) return
        setLinks(data)
        setError(null)
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Không thể tải dữ liệu.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  return { links, error }
}
