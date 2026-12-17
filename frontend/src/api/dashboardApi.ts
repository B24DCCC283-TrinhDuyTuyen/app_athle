import { apiFetch } from './apiClient'

// Khớp với DashboardSummaryResponse ở backend
export interface DashboardSummary {
  role: 'COACH' | 'ATHLETE'
  linkedCount: number
}

export const dashboardApi = {
  // GET /api/dashboard/summary, không có body nên không cần method
  summary: () => apiFetch<DashboardSummary>('/api/dashboard/summary'),
}
