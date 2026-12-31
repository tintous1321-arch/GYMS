import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireTenant } from '@/lib/tenant/context'
import { cambiarAcceso } from './actions'
import { GT_TZ } from '@/lib/format'
import EditEmployee from './editar'
import Access from './access'
import { NewEmployee, PasswordForm, ConfirmForm } from './forms'

export default async function EmpleadosPage() {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') redirect('/recepcion')
  const supabase = await createClient()
  const { data: rows } = await supabase
    .from('tenant_users')
    .select('user_id, role, active, full_name, shift_start, shift_end')
    .is('removed_at', null)
    .eq('tenant_id', ctx.tenantId)
    .neq('role', 'owner')
    .order('created_at')

  const { data: tenant } = await supabase
    .from('tenants').select('service_plan').eq('id', ctx.tenantId).single()
  const [{ data: branches }, { data: access }] = await Promise.all([
    supabase.from('branches').select('id, name').eq('tenant_id', ctx.tenantId).eq('active', true).order('created_at'),
    supabase.from('staff_branches').select('user_id, branch_id').eq('tenant_id', ctx.tenantId),
  ])
  const { data: former } = await supabase
    .from('tenant_users')
    .select('user_id, full_name, removed_at')
    .eq('tenant_id', ctx.tenantId)
    .not('removed_at', 'is', null)
    .order('removed_at', { ascending: false })

  const max = tenant?.service_plan === 'pro' ? 10 : 3
  const used = (rows ?? []).filter((r) => r.active).length
  const full = used >= max

  const admin = createAdminClient()
  const staff = await Promise.all((rows ?? []).map(async (r) => {
    const { data } = await admin.auth.admin.getUserById(r.user_id)
    return { ...r, email: data.user?.email ?? '', confirmed: !!data.user?.email_confirmed_at, name: r.full_name ?? '' }
  }))

  return (
    <main className="flex max-w-xl flex-col gap-6">
      <div>
        <h1 className="page-title">Empleados</h1>
        <p className="page-sub">Cuentas de tus cajeros · {used} de {max} usados</p>
      </div>

      {ctx.canWrite && !full && <NewEmployee />}
      {full && (
        <p className="card text-sm text-slate-600">
          Llegaste al límite de tu plan. Desactiva un empleado para crear otro{max === 3 ? ' o cambia al plan Pro' : ''}.
        </p>
      )}

      <section className="card">
        <ul className="flex flex-col divide-y divide-slate-100">
          {staff.map((s) => (
            <li key={s.user_id} className="flex flex-col gap-2 py-3">
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">{s.name || s.email}</p>
                  <p className="truncate text-xs text-slate-500">
                    {s.email}{s.shift_start && s.shift_end ? ` · ${s.shift_start.slice(0, 5)} a ${s.shift_end.slice(0, 5)}` : ''}
                  </p>
                </div>
                <span className={s.active && s.confirmed ? 'badge-ok' : 'badge-muted'}>
                  {!s.confirmed ? 'Sin confirmar' : s.active ? 'Activo' : 'Desactivado'}
                </span>
              </div>
              {ctx.canWrite && (
                <EditEmployee id={s.user_id} name={s.name || s.email}
                  start={s.shift_start?.slice(0, 5) ?? ''} end={s.shift_end?.slice(0, 5) ?? ''} />
              )}
              {ctx.canWrite && (branches?.length ?? 0) > 1 && (
                <Access id={s.user_id} role={s.role} branches={branches ?? []}
                  selected={(access ?? []).filter((a) => a.user_id === s.user_id).map((a) => a.branch_id)} />
              )}
              {ctx.canWrite && !s.confirmed && <ConfirmForm id={s.user_id} />}
              {ctx.canWrite && s.confirmed && (
                <>
                  <form action={cambiarAcceso.bind(null, s.user_id, !s.active)}>
                    <button disabled={!s.active && full} className="btn-ghost px-3 py-1.5 disabled:opacity-50">
                      {s.active ? 'Desactivar' : 'Reactivar'}
                    </button>
                  </form>
                  <PasswordForm id={s.user_id} />
                </>
              )}
            </li>
          ))}
          {staff.length === 0 && <li className="py-4 text-center text-sm text-slate-500">Aún no tienes empleados.</li>}
        </ul>
      </section>

      {(former?.length ?? 0) > 0 && (
        <section className="card">
          <h2 className="mb-2 font-semibold text-slate-900">Dados de baja</h2>
          <ul className="flex flex-col divide-y divide-slate-100 text-sm">
            {former!.map((f) => (
              <li key={f.user_id} className="flex items-center justify-between gap-3 py-2">
                <span className="truncate text-slate-700">{f.full_name ?? 'Sin nombre'}</span>
                <span className="shrink-0 text-xs text-slate-500">
                  Baja: {new Date(f.removed_at).toLocaleDateString('es', { timeZone: GT_TZ })}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}