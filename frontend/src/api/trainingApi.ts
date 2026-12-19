import { apiFetch } from './apiClient'

// Khớp với SessionStatus ở backend
export type SessionStatus = 'PLANNED' | 'DONE' | 'SKIPPED'

// Khớp với SessionResponse ở backend
export interface Session {
  id: number
  sessionDate: string
  title: string
  content: string | null
  targetDistanceMeters: number | null
  status: SessionStatus
}

// Khớp với PlanResponse ở backend
export interface Plan {
  id: number
  title: string
  startDate: string
  endDate: string
  coachId: number
  coachName: string
  athleteId: number
  athleteName: string
  sessions: Session[]
}

export interface CreatePlanInput {
  athleteId: number
  title: string
  startDate: string
  endDate: string
}

export interface CreateSessionInput {
  sessionDate: string
  title: string
  content?: string
  targetDistanceMeters?: number
}

const json = (body: unknown) => JSON.stringify(body)

export const trainingApi = {
  listPlans: () => apiFetch<Plan[]>('/api/training-plans'),

  getPlan: (id: number) => apiFetch<Plan>(`/api/training-plans/${id}`),

  createPlan: (input: CreatePlanInput) =>
    apiFetch<Plan>('/api/training-plans', { method: 'POST', body: json(input) }),

  addSession: (planId: number, input: CreateSessionInput) =>
    apiFetch<Session>(`/api/training-plans/${planId}/sessions`, {
      method: 'POST',
      body: json(input),
    }),

  // Chỉ VĐV của kế hoạch mới gọi được
  updateSessionStatus: (sessionId: number, status: SessionStatus) =>
    apiFetch<void>(`/api/training-plans/sessions/${sessionId}/status`, {
      method: 'PUT',
      body: json({ status }),
    }),
}
