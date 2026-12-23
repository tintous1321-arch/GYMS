import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { GT_TZ, todayGT, addDays, fmtTime, q } from '@/lib/format'

const METHOD: Record<string, string> = { cash: 'Efectivo', transfer: 'Transferencia', card: 'Tarjeta', other: 'Otro' }
const ACTION: Record<string, string> = { insert: 'Registró', update: 'Editó' }
const ENTITY: Record<string, string> = { members: 'un miembro', plans: 'un plan', products: 'un producto' }

export default async function ActividadPage({ searchParams }: {
  searchParams: Promise<{ fecha?: string; empleado?: string }>
}) {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') redirect('/recepcion')
  const { fecha, empleado = '' } = await searchParams
  const day = /^\d{4}-\d{2}-\d{2}$/.test(fecha ?? '') ? fecha! : todayGT()
  const from = `${day}T00:00:00-06:00`
  const to = `${addDays(day, 1)}T00:00:00-06:00`
  const supabase = await createClient()
  const id = ctx.tenantId

  const [users, shifts, pays, spent, changes] = await Promise.all([
    supabase.from('tenant_users').select('user_id, role, full_name, shift_start, shift_end').eq('tenant_id', id),
    supabase.from('shifts').select('*').eq('tenant_id', id).gte('started_at', from).lt('started_at', to).order('started_at'),
    supabase.from('payments').select('id, amount, method, concept, reference, created_by, created_at')
      .eq('tenant_id', id).gte('created_at', from).lt('created_at', to),
    supabase.from('expenses').select('id, amount, description, created_by, created_at')
      .eq('tenant_id', id).gte('created_at', from).lt('created_at', to),
    supabase.from('audit_log').select('id, action, entity, user_id, created_at')
      .eq('tenant_id', id).in('action', ['insert', 'update']).gte('created_at', from).lt('created_at', to),
  ])
  const failed = [users, shifts, pays, spent, changes].find((r) => r.error)
  if (failed) {
    console.error('actividad:', failed.error?.message)
    return <p className="card text-red-600">No se pudo cargar la actividad.</p>
  }

  const people = new Map((users.data ?? []).map((u) => [u.user_id, u]))
  const nameOf = (uid: string | null) => {
    const u = uid ? people.get(uid) : undefined
    return u?.role === 'owner' ? 'Dueño' : u?.full_name ?? 'Empleado eliminado'
  }
  const outside = (uid: string | null, iso: string) => {
    const u = uid ? people.get(uid) : undefined
    if (!u?.shift_start || !u.shift_end) return false
    const t = new Date(iso).toLocaleTimeString('en-GB', { timeZone: GT_TZ })
    return u.shift_start <= u.shift_end
      ? t < u.shift_start || t > u.shift_end
      : t < u.shift_start && t > u.shift_end // turno que pasa de medianoche
  }
  const mine = (uid: string | null) => !empleado || uid === empleado

  const events = [
    ...(pays.data ?? []).map((p) => ({
      key: `p${p.id}`, uid: p.created_by, at: p.created_at, amount: Number(p.amount),
      text: `${p.concept ?? 'Cobro'} · ${METHOD[p.method]}${p.reference ? ` · Boleta ${p.reference}` : ''}`,
    })),
    ...(spent.data ?? []).map((e) => ({
      key: `e${e.id}`, uid: e.created_by, at: e.created_at, amount: -Number(e.amount), text: `Gasto: ${e.description}`,
    })),
    ...(changes.data ?? []).map((c) => ({
      key: `a${c.id}`, uid: c.user_id as string, at: c.created_at, amount: null,
      text: `${ACTION[c.action] ?? c.action} ${ENTITY[c.entity ?? ''] ?? c.entity}`,
    })),
  ].filter((e) => mine(e.uid)).sort((a, b) => Date.parse(b.at) - Date.parse(a.at))

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="page-title">Actividad</h1>
        <p className="page-sub">Turnos y movimientos de tu equipo</p>
      </div>

      <form className="flex flex-wrap gap-2">
        <input type="date" name="fecha" defaultValue={day} className="input max-w-44" />
        <select name="empleado" defaultValue={empleado} className="input max-w-56">
          <option value="">Todos</option>
          {(users.data ?? []).map((u) => <option key={u.user_id} value={u.user_id}>{nameOf(u.user_id)}</option>)}
        </select>
        <button className="btn-primary">Ver</button>
      </form>

      <section className="card">
        <h2 className="mb-2 font-semibold text-slate-900">Turnos</h2>
        <ul className="flex flex-col divide-y divide-slate-100 text-sm">
          {(shifts.data ?? []).filter((s) => mine(s.user_id)).map((s) => {
            const diff = s.expected === null ? 0 : Number(s.found) - Number(s.expected)
            return (
              <li key={s.id} className="py-2.5">
                <p className="font-medium text-slate-900">
                  {nameOf(s.user_id)} · {fmtTime(s.started_at)} a {s.ended_at ? fmtTime(s.ended_at) : 'en curso'}
                  {s.ended_at && !s.handed_over ? ' (no entregó)' : ''}
                </p>
                <p className={diff ? 'font-semibold text-red-600' : 'text-slate-500'}>
                  Recibió {q(Number(s.found))}
                  {diff ? ` · ${diff < 0 ? 'faltan' : 'sobran'} ${q(Math.abs(diff))}, reportado a las ${fmtTime(s.started_at)}` : ' · cuadraba'}
                </p>
                {s.note && <p className="text-slate-600">{s.note}</p>}
              </li>
            )
          })}
          {(shifts.data ?? []).length === 0 && <li className="py-3 text-slate-500">Sin turnos este día.</li>}
        </ul>
      </section>

      <section className="card">
        <h2 className="mb-2 font-semibold text-slate-900">Movimientos</h2>
        <ul className="flex flex-col divide-y divide-slate-100 text-sm">
          {events.map((e) => (
            <li key={e.key} className="flex items-center gap-3 py-2.5">
              <span className="w-20 shrink-0 text-slate-500">{fmtTime(e.at)}</span>
              <div className="min-w-0 flex-1">
                <p className="text-slate-900">{e.text}</p>
                <p className="text-xs text-slate-500">
                  {nameOf(e.uid)}{outside(e.uid, e.at) && <span className="font-semibold text-amber-600"> · fuera de horario</span>}
                </p>
              </div>
              {e.amount !== null && <span className="font-semibold">{q(e.amount)}</span>}
            </li>
          ))}
          {events.length === 0 && <li className="py-3 text-slate-500">Sin movimientos.</li>}
        </ul>
      </section>
    </main>
  )
}