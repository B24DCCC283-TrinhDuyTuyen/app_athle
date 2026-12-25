import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  EVENT_OPTIONS,
  KIND_LABEL,
  performanceApi,
  type PerformanceRecord,
  type PersonalBest,
  type RaceEvent,
  type RecordKind,
} from '../../api/performanceApi'
import { linkApi, type Link } from '../../api/linkApi'
import { useAuth } from '../../auth/useAuth'
import { errorMessage } from '../../utils/errors'
import { formatDate } from '../../utils/format'
import { formatTime, parseTime, todayIso } from '../../utils/time'
import '../training/training.css'

// VĐV: ghi và xem thành tích của mình. HLV: xem thành tích của VĐV đã liên kết (chỉ đọc).
export default function PerformancePage() {
  const { user } = useAuth()
  const isCoach = user?.role === 'COACH'

  const [athletes, setAthletes] = useState<{ id: number; name: string }[]>([])
  // VĐV: đã có HLV theo dõi hay chưa. Có thì HLV ghi thành tích, không thì VĐV tự ghi.
  const [hasCoach, setHasCoach] = useState(false)
  // Mở từ trang "VĐV của tôi" thì có ?athlete=<id> để chọn sẵn VĐV đó
  const [searchParams] = useSearchParams()
  const [athleteId, setAthleteId] = useState(() => searchParams.get('athlete') ?? '')
  const [records, setRecords] = useState<PerformanceRecord[]>([])
  const [pbs, setPbs] = useState<PersonalBest[]>([])
  const [chartEvent, setChartEvent] = useState<RaceEvent>('M100')
  const [isLoading, setIsLoading] = useState(true)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  // Form ghi thành tích (chỉ VĐV)
  const [event, setEvent] = useState<RaceEvent>('M100')
  const [time, setTime] = useState('')
  const [recordedDate, setRecordedDate] = useState(() => todayIso())
  const [kind, setKind] = useState<RecordKind>('TRAINING')
  const [note, setNote] = useState('')

  // Liên kết đã chấp nhận: HLV dùng để chọn VĐV, VĐV dùng để biết mình có HLV hay chưa
  useEffect(() => {
    let cancelled = false

    linkApi
      .list()
      .then((data: Link[]) => {
        if (cancelled) return
        const accepted = data.filter((l) => l.status === 'ACCEPTED')
        if (isCoach) {
          setAthletes(accepted.map((l) => ({ id: l.athleteId, name: l.athleteName })))
        } else {
          setHasCoach(accepted.length > 0)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err))
      })

    return () => {
      cancelled = true
    }
  }, [isCoach])

  // Tải thành tích và kỷ lục: của chính mình (VĐV) hoặc của VĐV được chọn (HLV)
  useEffect(() => {
    if (isCoach && !athleteId) return
    let cancelled = false
    const id = Number(athleteId)

    const request = isCoach
      ? Promise.all([performanceApi.athleteRecords(id), performanceApi.athletePersonalBests(id)])
      : Promise.all([performanceApi.myRecords(), performanceApi.myPersonalBests()])

    request
      .then(([recordData, pbData]) => {
        if (cancelled) return
        setRecords(recordData)
        setPbs(pbData)
        setError(null)
      })
      .catch((err) => {
        if (!cancelled) setError(errorMessage(err))
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [isCoach, athleteId, reloadKey])

  // Dữ liệu cho biểu đồ: thành tích của một nội dung, sắp theo ngày tăng dần
  const chartData = useMemo(
    () =>
      records
        .filter((r) => r.event === chartEvent)
        .sort((a, b) => a.recordedDate.localeCompare(b.recordedDate))
        .map((r) => ({
          date: r.recordedDate,
          seconds: r.timeMillis / 1000,
        })),
    [records, chartEvent],
  )

  async function handleCreate(e: FormEvent) {
    e.preventDefault()

    if (isCoach && !athleteId) {
      setError('Hãy chọn VĐV trước khi ghi thành tích.')
      return
    }

    const timeMillis = parseTime(time)
    if (timeMillis === null) {
      setError('Thời gian không hợp lệ. Ví dụ: 02:15.30 hoặc 15.30.')
      return
    }
    if (!recordedDate) {
      setError('Vui lòng chọn ngày.')
      return
    }

    setIsBusy(true)
    setError(null)
    setSuccess(null)
    try {
      const input = {
        event,
        timeMillis,
        recordedDate,
        kind,
        note: note.trim() || undefined,
      }
      if (isCoach) {
        await performanceApi.createRecordForAthlete(Number(athleteId), input)
      } else {
        await performanceApi.createRecord(input)
      }
      setSuccess('Đã ghi thành tích.')
      setTime('')
      setNote('')
      setReloadKey((k) => k + 1)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setIsBusy(false)
    }
  }

  const showingData = !isCoach || athleteId !== ''
  // HLV ghi khi đã chọn VĐV; VĐV chỉ ghi khi chưa có HLV
  const canRecord = isCoach ? athleteId !== '' : !hasCoach
  const eventLabel = (value: RaceEvent) => EVENT_OPTIONS.find((o) => o.value === value)?.label ?? value

  return (
    <>
      <h1 className="app-page-title">{isCoach ? 'Thành tích VĐV' : 'Thành tích'}</h1>
      <p className="app-page-sub">
        {isCoach
          ? 'Xem thành tích và kỷ lục cá nhân của các VĐV bạn huấn luyện.'
          : 'Ghi lại thành tích tập luyện và thi đấu, theo dõi kỷ lục cá nhân.'}
      </p>

      {error && <p className="tr-message tr-message--error">{error}</p>}
      {success && <p className="tr-message tr-message--success">{success}</p>}

      {isCoach && (
        <section className="tr-section">
          <h2 className="tr-section__title">Chọn VĐV</h2>
          {athletes.length === 0 ? (
            <p className="tr-empty">Bạn chưa có VĐV nào được chấp nhận liên kết.</p>
          ) : (
            <select value={athleteId} onChange={(e) => setAthleteId(e.target.value)} aria-label="Chọn VĐV">
              <option value="">-- Chọn VĐV --</option>
              {athletes.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          )}
        </section>
      )}

      {!isCoach && hasCoach && (
        <section className="tr-section">
          <p className="tr-empty">
            Bạn đang có HLV theo dõi, nên thành tích sẽ do HLV ghi lại. Bạn vẫn xem được toàn bộ thành tích ở bên dưới.
          </p>
        </section>
      )}

      {canRecord && (
        <section className="tr-section">
          <h2 className="tr-section__title">{isCoach ? 'Ghi thành tích cho VĐV' : 'Ghi thành tích mới'}</h2>
          <form className="tr-form" onSubmit={handleCreate}>
            <label>
              Nội dung
              <select value={event} onChange={(e) => setEvent(e.target.value as RaceEvent)} disabled={isBusy}>
                {EVENT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Thời gian
              <input
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                disabled={isBusy}
                placeholder="02:15.30"
                inputMode="decimal"
              />
            </label>
            <label>
              Ngày
              <input type="date" value={recordedDate} onChange={(e) => setRecordedDate(e.target.value)} disabled={isBusy} />
            </label>
            <label>
              Loại
              <select value={kind} onChange={(e) => setKind(e.target.value as RecordKind)} disabled={isBusy}>
                <option value="TRAINING">{KIND_LABEL.TRAINING}</option>
                <option value="COMPETITION">{KIND_LABEL.COMPETITION}</option>
              </select>
            </label>
            <label className="tr-form__wide">
              Ghi chú
              <input
                type="text"
                value={note}
                maxLength={255}
                onChange={(e) => setNote(e.target.value)}
                disabled={isBusy}
                placeholder="Không bắt buộc"
              />
            </label>
            <button type="submit" className="tr-button tr-button--primary" disabled={isBusy}>
              GHI THÀNH TÍCH
            </button>
          </form>
        </section>
      )}

      {!showingData && <p className="tr-empty">Hãy chọn một VĐV để xem thành tích.</p>}

      {showingData && (
        <>
          <section className="tr-section">
            <h2 className="tr-section__title">Kỷ lục cá nhân (thi đấu)</h2>
            {isLoading && <p className="tr-empty">Đang tải...</p>}
            {!isLoading && pbs.length === 0 && (
              <p className="tr-empty">Chưa có thành tích thi đấu nào để tính kỷ lục.</p>
            )}
            <div className="tr-stat-grid">
              {pbs.map((pb) => (
                <div key={pb.event} className="tr-stat">
                  <div className="tr-stat__label">
                    {pb.eventLabel} · {formatDate(pb.recordedDate)}
                  </div>
                  <div className="tr-stat__value">{formatTime(pb.timeMillis)}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="tr-section">
            <h2 className="tr-section__title">Tiến bộ theo thời gian</h2>
            <div className="tr-form" style={{ marginBottom: 12 }}>
              <label>
                Nội dung
                <select value={chartEvent} onChange={(e) => setChartEvent(e.target.value as RaceEvent)}>
                  {EVENT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {chartData.length === 0 ? (
              <p className="tr-empty">Chưa có thành tích cho {eventLabel(chartEvent)}.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={chartData} margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d8d2c6" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v) => formatDate(String(v))}
                    stroke="#6b7166"
                  />
                  <YAxis
                    tickFormatter={(v) => formatTime(Number(v) * 1000)}
                    width={90}
                    domain={['dataMin - 1', 'dataMax + 1']}
                    stroke="#6b7166"
                  />
                  <Tooltip
                    formatter={(value) => [formatTime(Number(value) * 1000), 'Thời gian']}
                    labelFormatter={(label) => formatDate(String(label))}
                  />
                  <Line
                    type="monotone"
                    dataKey="seconds"
                    stroke="#c2410c"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </section>

          <section className="tr-section">
            <h2 className="tr-section__title">Lịch sử thành tích ({records.length})</h2>
            {records.length === 0 ? (
              <p className="tr-empty">Chưa có thành tích nào.</p>
            ) : (
              <table className="tr-table">
                <thead>
                  <tr>
                    <th>Ngày</th>
                    <th>Nội dung</th>
                    <th>Loại</th>
                    <th className="tr-num">Thời gian</th>
                    <th>Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id}>
                      <td>{formatDate(r.recordedDate)}</td>
                      <td>{r.eventLabel}</td>
                      <td>{KIND_LABEL[r.kind]}</td>
                      <td className="tr-num">{formatTime(r.timeMillis)}</td>
                      <td>{r.note ?? ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </>
  )
}
