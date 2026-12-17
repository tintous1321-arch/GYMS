import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import Scanner from './scanner'

export default async function RecepcionPage() {
  const ctx = await requireTenant()
  const supabase = await createClient()

  const { data: recent } = await supabase
    .from('check_ins')
    .select('id, checked_at, result, reason, method, members(full_name)')
    .eq('tenant_id', ctx.tenantId)
    .order('checked_at', { ascending: false })
    .limit(10)

  return (
    <main className="flex flex-col gap-8">
      <h1 className="text-2xl font-bold">Recepción</h1>
      {ctx.canWrite ? <Scanner /> : <p>El check-in está deshabilitado mientras el servicio esté suspendido.</p>}

      <section>
        <h2 className="mb-2 text-lg font-semibold">Últimos accesos</h2>
        <ul className="flex flex-col gap-1 text-sm">
          {(recent ?? []).map((c) => {
            const m = Array.isArray(c.members) ? c.members[0] : c.members
            return (
              <li key={c.id}>
                {new Date(c.checked_at).toLocaleTimeString('es')} ·{' '}
                {m?.full_name ?? 'No registrado'} · {c.result === 'allowed' ? '✅' : '❌'} {c.reason ?? ''} · {c.method}
              </li>
            )
          })}
          {(recent ?? []).length === 0 && <li>Aún no hay accesos.</li>}
        </ul>
      </section>
    </main>
  )
}