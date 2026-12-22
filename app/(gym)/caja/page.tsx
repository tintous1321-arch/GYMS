import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { getTodaySummary } from '@/lib/caja/today'
import DayPassForm from './day-pass-form'
import ExpenseForm from './expense-form'
import TodayCards from './today-cards'
import Movements from './movements'

export default async function CajaPage() {
  const ctx = await requireTenant()
  const supabase = await createClient()

  if (!ctx.canWrite) return <p className="card text-slate-500">El servicio está suspendido: la caja está en solo lectura.</p>

  // también los desactivados, para contar bien los clientes de hoy
  const { data: planRows } = await supabase
    .from('plans')
    .select('id, name, price, active')
    .eq('tenant_id', ctx.tenantId)
    .eq('is_day_pass', true)
    .order('name')
  const rows = planRows ?? []
  const dayPlans = rows.filter((p) => p.active).map((p) => ({ id: p.id, name: p.name, price: Number(p.price) }))

  const today = await getTodaySummary(supabase, ctx.tenantId, rows.map((p) => p.id))
  if (!today) return <p className="card text-red-600">No se pudo cargar la caja. Intenta de nuevo.</p>

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="page-title">Caja</h1>
        <p className="page-sub">Lo cobrado hoy. No hace falta abrir ni cerrar la caja.</p>
      </div>
      <TodayCards today={today} />
      <div className="grid gap-4 md:grid-cols-2">
        <DayPassForm plans={dayPlans} isOwner={ctx.role === 'owner'} />
        <ExpenseForm />
      </div>
      <Movements list={today.movements} canVoid={ctx.role === 'owner'} />
    </main>
  )
}