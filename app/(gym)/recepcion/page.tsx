import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { fmtTime } from '@/lib/format'
import Scanner from './scanner'

export default async function RecepcionPage() {
  const ctx = await requireTenant()
  const supabase = await createClient()

  const { data: recent } = await supabase
    .from('check_ins')
    .select('id, checked_at, result, reason, method, members!check_ins_member_id_fkey(full_name)')
    .eq('tenant_id', ctx.tenantId)
    .order('checked_at', { ascending: false })
    .limit(12)

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="page-title">Recepción</h1>
        <p className="page-sub">Control de acceso en la puerta</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {ctx.canWrite ? (
            <Scanner />
          ) : (
            <p className="card text-slate-500">El check-in está deshabilitado mientras el servicio esté suspendido.</p>
          )}
        </div>

        <section className="card lg:col-span-2">
          <h2 className="mb-3 font-semibold text-slate-900">Últimos accesos</h2>
          <ul className="flex flex-col divide-y divide-slate-100">
            {(recent ?? []).map((c) => {
              const m = Array.isArray(c.members) ? c.members[0] : c.members
              const ok = c.result === 'allowed'
              return (
                <li key={c.id} className="flex items-center gap-3 py-2.5">
                  <span className="w-12 shrink-0 text-xs tabular-nums text-slate-500">{fmtTime(c.checked_at)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-slate-800">{m?.full_name ?? 'No registrado'}</p>
                    {!ok && c.reason && <p className="truncate text-xs text-slate-500">{c.reason}</p>}
                  </div>
                  <span className={ok ? 'badge-ok' : 'badge-bad'}>{ok ? 'Permitido' : 'Denegado'}</span>
                </li>
              )
            })}
            {(recent ?? []).length === 0 && <li className="py-6 text-center text-sm text-slate-500">Aún no hay accesos.</li>}
          </ul>
        </section>
      </div>
    </main>
  )
}