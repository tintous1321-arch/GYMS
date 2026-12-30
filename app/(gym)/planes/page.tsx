import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import PlanList, { type Plan } from './plan-list'
import MembershipForm from './membership-form'
import DayPlanForm from './day-plan-form'

export default async function PlanesPage() {
  const ctx = await requireTenant()
  const supabase = await createClient()
  const { data } = await supabase
    .from('plans')
    .select('id, name, price, duration_days, is_day_pass, active, all_branches, branch_id')
    .eq('tenant_id', ctx.tenantId)
    .is('deleted_at', null)
    // los de esta sucursal y los que no tienen sucursal (premium)
    .or(`branch_id.is.null,branch_id.eq.${ctx.branchId}`)
    .order('created_at')

  const plans = (data ?? []) as Plan[]
  const canEdit = ctx.role === 'owner' && ctx.canWrite

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="page-title">Planes</h1>
        <p className="page-sub">Lo que vendes en esta sucursal</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card flex h-fit flex-col gap-4">
          <div>
            <h2 className="font-semibold text-slate-900">Planes de membresía</h2>
            <p className="text-xs text-slate-500">Para clientes registrados. Duran 5 días o más. Se cobran en la ficha del miembro.</p>
          </div>
          <PlanList plans={plans.filter((p) => !p.is_day_pass)} canEdit={canEdit} />
          {canEdit && <MembershipForm />}
        </section>

        <section className="card flex h-fit flex-col gap-4">
          <div>
            <h2 className="font-semibold text-slate-900">Pago por día</h2>
            <p className="text-xs text-slate-500">Para quien entra solo hoy, sin registrarse. Se cobra en Caja.</p>
          </div>
          <PlanList plans={plans.filter((p) => p.is_day_pass)} canEdit={canEdit} />
          {canEdit && <DayPlanForm />}
        </section>
      </div>
    </main>
  )
}