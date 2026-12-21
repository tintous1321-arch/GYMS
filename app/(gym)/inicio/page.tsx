import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { addDays, diffDays, fmtDate, q, todayGT } from '@/lib/format'

type Embedded<T> = T | T[] | null
const one = <T,>(v: Embedded<T>) => (Array.isArray(v) ? v[0] : v) ?? null

export default async function InicioPage() {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') redirect('/recepcion')
  const supabase = await createClient()

  const today = todayGT()
  const startOfDay = `${today}T00:00:00-06:00` // Guatemala no cambia de horario
  const limit = addDays(today, 7)

  const [active, pays, allowed, denied, ms] = await Promise.all([
    supabase.from('members').select('id', { count: 'exact', head: true })
      .eq('tenant_id', ctx.tenantId).eq('status', 'active'),
    supabase.from('payments').select('amount, method')
      .eq('tenant_id', ctx.tenantId).gte('created_at', startOfDay),
    supabase.from('check_ins').select('id', { count: 'exact', head: true })
      .eq('tenant_id', ctx.tenantId).eq('result', 'allowed').gte('checked_at', startOfDay),
    supabase.from('check_ins').select('id', { count: 'exact', head: true })
      .eq('tenant_id', ctx.tenantId).eq('result', 'denied').gte('checked_at', startOfDay),
    supabase.from('memberships').select('member_id, ends_on, members!memberships_member_id_fkey(full_name, phone, status)')
      .eq('tenant_id', ctx.tenantId).is('voided_at', null).gte('ends_on', today).limit(1000),
  ])

  const total = (pays.data ?? []).reduce((s, p) => s + Number(p.amount), 0)
  const cash = (pays.data ?? []).filter((p) => p.method === 'cash').reduce((s, p) => s + Number(p.amount), 0)

  // La vigencia más lejana de cada miembro decide si vence pronto
  const latest = new Map<string, { ends: string; name: string; phone: string | null }>()
  for (const m of ms.data ?? []) {
    const member = one(m.members as Embedded<{ full_name: string; phone: string | null; status: string }>)
    if (!member || member.status !== 'active') continue
    const prev = latest.get(m.member_id)
    if (!prev || m.ends_on > prev.ends) latest.set(m.member_id, { ends: m.ends_on, name: member.full_name, phone: member.phone })
  }
  const soon = [...latest.entries()]
    .filter(([, v]) => v.ends <= limit)
    .sort((a, b) => a[1].ends.localeCompare(b[1].ends))

  const stats = [
    { label: 'Ingresos de hoy', value: q(total), hint: `Efectivo ${q(cash)} · otros ${q(total - cash)}` },
    { label: 'Entradas de hoy', value: String(allowed.count ?? 0), hint: `${denied.count ?? 0} denegadas` },
    { label: 'Miembros activos', value: String(active.count ?? 0), hint: 'con estado activo' },
    { label: 'Vencen en 7 días', value: String(soon.length), hint: 'a quienes renovar' },
  ]

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="page-title">Inicio</h1>
        <p className="page-sub">Resumen de hoy, {fmtDate(today)}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card">
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{s.value}</p>
            <p className="mt-1 text-xs text-slate-500">{s.hint}</p>
          </div>
        ))}
      </div>

      <section className="card">
        <h2 className="font-semibold text-slate-900">Membresías por vencer</h2>
        <p className="page-sub mb-4">Quienes vencen en los próximos 7 días</p>
        <ul className="flex flex-col divide-y divide-slate-100">
          {soon.slice(0, 10).map(([id, v]) => {
            const left = diffDays(today, v.ends)
            return (
              <li key={id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <Link href={`/miembros/${id}`} className="font-medium text-slate-800 hover:text-brand-600">{v.name}</Link>
                  <p className="text-xs text-slate-500">{v.phone ?? 'sin teléfono'}</p>
                </div>
                <span className={left <= 2 ? 'badge-bad' : 'badge-warn'}>
                  {left === 0 ? 'Vence hoy' : `Vence en ${left} d`}
                </span>
                <Link href={`/miembros/${id}`} className="btn-ghost px-3 py-1.5">Renovar</Link>
              </li>
            )
          })}
          {soon.length === 0 && <li className="py-6 text-center text-sm text-slate-500">Nadie vence en los próximos 7 días.</li>}
        </ul>
      </section>
    </main>
  )
}