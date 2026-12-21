import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { q } from '@/lib/format'
import PlanForm from './plan-form'
import { setPlanActivo } from './actions'

export default async function PlanesPage() {
  const ctx = await requireTenant()
  const supabase = await createClient()
  const { data: plans } = await supabase
    .from('plans')
    .select('id, name, price, duration_days, is_day_pass, active')
    .eq('tenant_id', ctx.tenantId)
    .order('created_at')

  const owner = ctx.role === 'owner'
  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="page-title">Planes</h1>
        <p className="page-sub">Lo que vendes en recepción</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(plans ?? []).map((p) => (
          <div key={p.id} className={`card flex flex-col gap-2 ${p.active ? '' : 'opacity-50'}`}>
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-semibold text-slate-900">{p.name}</h2>
              {p.is_day_pass && <span className="badge-muted">Por día</span>}
            </div>
            <p className="text-3xl font-bold text-brand-600">{q(Number(p.price))}</p>
            <p className="text-sm text-slate-500">{p.duration_days} día(s)</p>
            {owner && ctx.canWrite && (
              <form action={setPlanActivo.bind(null, p.id, !p.active)} className="mt-2">
                <button className="btn-ghost w-full">{p.active ? 'Desactivar' : 'Activar'}</button>
              </form>
            )}
          </div>
        ))}
        {(plans ?? []).length === 0 && <p className="card text-slate-500">Aún no hay planes.</p>}
      </div>
      {owner && ctx.canWrite && <PlanForm />}
    </main>
  )
}