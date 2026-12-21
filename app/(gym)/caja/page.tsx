import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import CobroForm, { type PlanOption } from '../cobros/cobro-form'
import { fmtDateTime, fmtTime, q } from '@/lib/format'
import { AbrirForm, CerrarForm, GastoForm } from './caja-forms'

const METHOD: Record<string, string> = { cash: 'Efectivo', transfer: 'Transferencia', card: 'Tarjeta', other: 'Otro' }

export default async function CajaPage() {
  const ctx = await requireTenant()
  const supabase = await createClient()

  if (!ctx.canWrite) return <p className="card text-slate-500">El servicio está suspendido: la caja está en solo lectura.</p>

  const { data: session } = await supabase
    .from('cash_sessions')
    .select('id, opened_at, opening_amount')
    .eq('tenant_id', ctx.tenantId)
    .eq('opened_by', ctx.userId)
    .is('closed_at', null)
    .maybeSingle()

  if (!session) {
    return (
      <main className="flex flex-col gap-4">
        <h1 className="page-title">Caja</h1>
        <p className="page-sub">Necesitas un turno abierto para cobrar.</p>
        <AbrirForm />
      </main>
    )
  }

  const { data: pays } = await supabase
    .from('payments')
   .select('id, amount, method, concept, created_at, members!payments_member_id_fkey(full_name)')
    .eq('cash_session_id', session.id)
    .order('created_at', { ascending: false })

  const { data: planRows } = await supabase
    .from('plans')
    .select('id, name, price, duration_days')
    .eq('tenant_id', ctx.tenantId)
    .eq('is_day_pass', true)
    .eq('active', true)
    .order('name')
  const dayPlans: PlanOption[] = (planRows ?? []).map((p) => ({ ...p, price: Number(p.price) }))

  const total = (pays ?? []).reduce((s, p) => s + Number(p.amount), 0)

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="page-title">Caja</h1>
        <p className="page-sub">Turno abierto desde {fmtDateTime(session.opened_at)}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card"><p className="text-sm text-slate-500">Apertura</p><p className="mt-1 text-2xl font-bold text-slate-900">{q(Number(session.opening_amount))}</p></div>
        <div className="card"><p className="text-sm text-slate-500">Cobrado en el turno</p><p className="mt-1 text-2xl font-bold text-emerald-600">{q(total)}</p></div>
        <div className="card"><p className="text-sm text-slate-500">Movimientos</p><p className="mt-1 text-2xl font-bold text-slate-900">{(pays ?? []).length}</p></div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <CobroForm memberId={null} plans={dayPlans} isOwner={ctx.role === 'owner'} title="Pase por día" />
        <GastoForm />
        <CerrarForm sessionId={session.id} />
      </div>

      <section className="card">
        <h2 className="mb-3 font-semibold text-slate-900">Movimientos del turno</h2>
        <ul className="flex flex-col divide-y divide-slate-100 text-sm">
          {(pays ?? []).map((p) => {
            const m = Array.isArray(p.members) ? p.members[0] : p.members
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-x-3 py-2.5">
                <span className="w-12 text-xs tabular-nums text-slate-500">{fmtTime(p.created_at)}</span>
                <span className="flex-1 text-slate-700">{p.concept}{m?.full_name ? ` · ${m.full_name}` : ''}</span>
                <span className="badge-muted">{METHOD[p.method] ?? p.method}</span>
                <span className="w-24 text-right tabular-nums text-slate-800">{q(Number(p.amount))}</span>
              </li>
            )
          })}
          {(pays ?? []).length === 0 && <li className="py-6 text-center text-slate-500">Aún no hay cobros en este turno.</li>}
        </ul>
      </section>
    </main>
  )
}