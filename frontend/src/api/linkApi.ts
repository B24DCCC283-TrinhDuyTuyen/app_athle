import { apiFetch } from './apiClient'

// Khớp với LinkResponse ở backend
export type LinkStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED'
export type Party = 'COACH' | 'ATHLETE'

export interface Link {
  id: number
  status: LinkStatus
  initiatedBy: Party
  coachId: number
  coachName: string
  athleteId: number
  athleteName: string
  requestedAt: string
  respondedAt: string | null
}

// Khớp với CandidateResponse ở backend
export interface Candidate {
  id: number
  username: string
  fullName: string
}

const json = (body: unknown) => JSON.stringify(body)

export const linkApi = {
  list: () => apiFetch<Link[]>('/api/coach-athlete/links'),

  candidates: () => apiFetch<Candidate[]>('/api/coach-athlete/candidates'),

  // VĐV gửi yêu cầu cho HLV (userId là id của HLV)
  sendToCoach: (userId: number) =>
    apiFetch<void>('/api/coach-athlete/requests/to-coach', {
      method: 'POST',
      body: json({ userId }),
    }),

  // HLV mời VĐV (userId là id của VĐV)
  inviteAthlete: (userId: number) =>
    apiFetch<void>('/api/coach-athlete/requests/to-athlete', {
      method: 'POST',
      body: json({ userId }),
    }),

  accept: (id: number) =>
    apiFetch<void>(`/api/coach-athlete/links/${id}/accept`, { method: 'POST' }),

  reject: (id: number) =>
    apiFetch<void>(`/api/coach-athlete/links/${id}/reject`, { method: 'POST' }),

  // Hủy yêu cầu đang chờ do mình gửi, hoặc hủy liên kết đã chấp nhận
  remove: (id: number) =>
    apiFetch<void>(`/api/coach-athlete/links/${id}`, { method: 'DELETE' }),
}
