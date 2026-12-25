import { apiFetch } from './apiClient'

// Khớp với enum RaceEvent và RecordKind ở backend
export type RaceEvent = 'M100' | 'M200' | 'M400' | 'M800' | 'M1500' | 'M5000' | 'M10000'
export type RecordKind = 'TRAINING' | 'COMPETITION'

export const EVENT_OPTIONS: { value: RaceEvent; label: string }[] = [
  { value: 'M100', label: '100m' },
  { value: 'M200', label: '200m' },
  { value: 'M400', label: '400m' },
  { value: 'M800', label: '800m' },
  { value: 'M1500', label: '1500m' },
  { value: 'M5000', label: '5000m' },
  { value: 'M10000', label: '10000m' },
]

export const KIND_LABEL: Record<RecordKind, string> = {
  TRAINING: 'Tập luyện',
  COMPETITION: 'Thi đấu',
}

// Khớp với RecordResponse ở backend
export interface PerformanceRecord {
  id: number
  event: RaceEvent
  eventLabel: string
  timeMillis: number
  recordedDate: string
  kind: RecordKind
  note: string | null
}

// Khớp với PbResponse ở backend
export interface PersonalBest {
  event: RaceEvent
  eventLabel: string
  timeMillis: number
  recordedDate: string
}

export interface CreateRecordInput {
  event: RaceEvent
  timeMillis: number
  recordedDate: string
  kind: RecordKind
  note?: string
}

const json = (body: unknown) => JSON.stringify(body)

export const performanceApi = {
  // VĐV chưa có HLV tự ghi thành tích của mình
  createRecord: (input: CreateRecordInput) =>
    apiFetch<PerformanceRecord>('/api/performance/records', {
      method: 'POST',
      body: json(input),
    }),

  // HLV ghi thành tích cho VĐV đã liên kết
  createRecordForAthlete: (athleteId: number, input: CreateRecordInput) =>
    apiFetch<PerformanceRecord>(`/api/performance/athletes/${athleteId}/records`, {
      method: 'POST',
      body: json(input),
    }),

  myRecords: () => apiFetch<PerformanceRecord[]>('/api/performance/records/me'),

  myPersonalBests: () => apiFetch<PersonalBest[]>('/api/performance/records/me/pb'),

  // HLV xem thành tích của VĐV đã liên kết
  athleteRecords: (athleteId: number) =>
    apiFetch<PerformanceRecord[]>(`/api/performance/athletes/${athleteId}/records`),

  athletePersonalBests: (athleteId: number) =>
    apiFetch<PersonalBest[]>(`/api/performance/athletes/${athleteId}/pb`),
}
