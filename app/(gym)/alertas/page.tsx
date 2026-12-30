import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { marcarVista, resolverCambio } from './actions'

const KIND: Record<string, string> = { name: 'Nombre', photo: 'Foto', face: 'Rostro', fingerprint: 'Huella' }

export default async function AlertasPage() {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') redirect('/recepcion')
  const supabase = await createClient()
  const [alerts, requests] = await Promise.all([
    supabase.from('owner_alerts').select('id, message, created_at')
      .eq('tenant_id', ctx.tenantId).is('seen_at', null).order('created_at', { ascending: false }).limit(100),
    supabase.from('change_requests').select('id, kind, reason, new_name, members(full_name)')
      .eq('tenant_id', ctx.tenantId).eq('status', 'pending').order('requested_at'),
  ])
  if (alerts.error || requests.error) {
    console.error('alertas:', alerts.error?.message ?? requests.error?.message)
    return <p className="card text-red-600">No se pudieron cargar las alertas.</p>
  }

  return (
    <main className="flex flex-col gap-6">
      <h1 className="page-title">Alertas</h1>
      <section className="card flex flex-col gap-3">
        <h2 className="font-semibold text-slate-900">Cambios por aprobar</h2>
        {requests.data.length === 0 && <p className="text-sm text-slate-500">No hay solicitudes.</p>}
        {requests.data.map((r) => {
          const m = Array.isArray(r.members) ? r.members[0] : r.members
          return (
            <div key={r.id} className="flex flex-wrap items-center gap-2 text-sm">
              <span>{m?.full_name} · {KIND[r.kind] ?? r.kind}{r.new_name ? ` → ${r.new_name}` : ''} · {r.reason}</span>
              <form action={resolverCambio.bind(null, r.id, true)}><button className="btn-primary px-3 py-1.5">Aprobar</button></form>
              <form action={resolverCambio.bind(null, r.id, false)}><button className="btn-ghost px-3 py-1.5">Rechazar</button></form>
            </div>
          )
        })}
      </section>
      <section className="card flex flex-col gap-3">
        <h2 className="font-semibold text-slate-900">Avisos sin ver</h2>
        {alerts.data.length === 0 && <p className="text-sm text-slate-500">Nada nuevo.</p>}
        {alerts.data.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center gap-2 text-sm">
            <span>{new Date(a.created_at).toLocaleString('es-GT', { timeZone: 'America/Guatemala' })} · {a.message}</span>
            <form action={marcarVista.bind(null, a.id)}><button className="btn-ghost px-3 py-1.5">Visto</button></form>
          </div>
        ))}
      </section>
    </main>
  )
}