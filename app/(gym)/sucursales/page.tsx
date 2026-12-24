import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { q, todayGT } from '@/lib/format'
import { compartirMiembros } from './actions'
import { BranchForm, EnterButton } from './forms'

type Row = {
  id: string; name: string; income: number; expenses: number; profit: number
  members: number; entries: number; mismatches: number; staff: number
}

export default async function SucursalesPage() {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') redirect('/recepcion')
  const supabase = await createClient()
  const from = `${todayGT().slice(0, 7)}-01T00:00:00-06:00`
  const [{ data, error }, { data: branches }, { data: tenant }] = await Promise.all([
    supabase.rpc('branch_summary', { p_tenant: ctx.tenantId, p_from: from }),
    supabase.from('branches').select('id, name, address').eq('tenant_id', ctx.tenantId),
    supabase.from('tenants').select('members_all_branches').eq('id', ctx.tenantId).single(),
  ])
  if (error) {
    console.error('branch_summary:', error.code, error.message)
    return <p className="card text-red-600">No se pudieron cargar las sucursales.</p>
  }
  const rows = (data ?? []) as Row[]
  const total = (k: 'income' | 'expenses' | 'profit') => rows.reduce((s, r) => s + Number(r[k]), 0)
  const shared = !!tenant?.members_all_branches

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="page-title">Sucursales</h1>
        <p className="page-sub">
          Este mes: ingresos {q(total('income'))} · gastos {q(total('expenses'))} · ganancia de productos {q(total('profit'))}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {rows.map((r) => (
          <section key={r.id} className="card flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold text-slate-900">{r.name}{r.id === ctx.branchId ? ' (estás aquí)' : ''}</h2>
              <EnterButton id={r.id} />
            </div>
            {Number(r.staff) === 0 && <p className="badge-warn self-start">Falta asignar personal</p>}
            <dl className="grid grid-cols-2 gap-2 text-sm">
              {[
                ['Ingresos', q(Number(r.income))], ['Gastos', q(Number(r.expenses))],
                ['Ganancia de productos', q(Number(r.profit))], ['Miembros activos', r.members],
                ['Entradas', r.entries], ['Descuadres', r.mismatches],
              ].map(([label, value]) => (
                <div key={String(label)}>
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="font-semibold text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
            <details>
              <summary className="cursor-pointer text-sm text-slate-500">Editar nombre y dirección</summary>
              <div className="mt-2">
                <BranchForm branch={branches?.find((b) => b.id === r.id)} />
              </div>
            </details>
          </section>
        ))}
      </div>

      {rows.length > 1 && (
        <section className="card flex flex-col gap-2">
          <h2 className="font-semibold text-slate-900">¿Tus miembros pueden entrar a cualquier sucursal?</h2>
          <p className="text-sm text-slate-600">Ahora: {shared ? 'Sí, a cualquiera.' : 'No, solo a la suya.'}</p>
          {ctx.canWrite && (
            <form action={compartirMiembros.bind(null, !shared)}>
              <button className="btn-ghost">{shared ? 'Dejar solo su sucursal' : 'Permitir en todas'}</button>
            </form>
          )}
        </section>
      )}

      {ctx.canWrite && (
        <section className="card max-w-md">
          <h2 className="mb-3 font-semibold text-slate-900">Nueva sucursal</h2>
          <BranchForm />
        </section>
      )}
    </main>
  )
}