// Fechas y dinero del panel. La zona horaria del gimnasio está fija en Guatemala por ahora.
export const GT_TZ = 'America/Guatemala'

export const todayGT = () => new Date().toLocaleDateString('en-CA', { timeZone: GT_TZ })

export function addDays(ymd: string, n: number) {
  const d = new Date(`${ymd}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export const diffDays = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000)

export const fmtDate = (ymd: string) => {
  const [y, m, d] = ymd.split('-')
  return `${d}/${m}/${y}`
}

export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('es', { timeZone: GT_TZ, hour: '2-digit', minute: '2-digit' })

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('es', { timeZone: GT_TZ, dateStyle: 'short', timeStyle: 'short' })

export const q = (n: number) =>
  `Q${n.toLocaleString('es-GT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export type Vigencia = { kind: 'none' | 'ok' | 'soon' | 'expired'; label: string; ends?: string }

/** Estado de la membresía a partir de la fecha de vencimiento más lejana. */
export function vigencia(maxEnds: string | null | undefined, today = todayGT()): Vigencia {
  if (!maxEnds) return { kind: 'none', label: 'Sin membresía' }
  const left = diffDays(today, maxEnds)
  if (left < 0) return { kind: 'expired', label: `Vencida el ${fmtDate(maxEnds)}`, ends: maxEnds }
  if (left <= 7) return { kind: 'soon', label: `Vence ${fmtDate(maxEnds)} (${left} d)`, ends: maxEnds }
  return { kind: 'ok', label: `Vigente hasta ${fmtDate(maxEnds)}`, ends: maxEnds }
}

/** Monto escrito por una persona: acepta "12,50" o "12.50". Devuelve NaN si no es un número. */
export function parseMoney(raw: string): number {
  const v = raw.trim().replace(',', '.')
  return v === '' ? NaN : Number(v)
}