import { getGyms } from '@/lib/admin/gyms'
import { getPendingSignups } from '@/lib/admin/signups'
import { planById, money } from '@/lib/site'
import { logout } from '../login/actions'
import { approveSignup, rejectSignup } from './actions'

export default async function AdminPage() {
  const [gyms, signups] = await Promise.all([getGyms(), getPendingSignups()])

  return (
    <main className="flex flex-col gap-8 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Panel de plataforma</h1>
        <form action={logout}><button className="rounded border px-4 py-2">Cerrar sesión</button></form>
      </header>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Solicitudes por revisar ({signups.length})</h2>
        {signups.length === 0 && <p className="text-gray-600">No hay boletas pendientes.</p>}
        <div className="flex flex-col gap-4">
          {signups.map((s) => {
            const plan = planById(s.service_plan)
            const expected = plan ? plan.price * s.months : 0
            const isPdf = s.receipt_path?.endsWith('.pdf')
            return (
              <article key={s.id} className="grid gap-4 rounded border p-4 sm:grid-cols-[1fr_auto]">
                <div className="flex flex-col gap-1">
                  <p className="text-lg font-semibold">{s.gym_name}</p>
                  <p className="text-sm text-gray-600">
                    Plan {plan?.name ?? s.service_plan} · {s.months} {s.months === 1 ? 'mes' : 'meses'} · esperado {money(expected)}
                  </p>
                  <p className="text-sm text-gray-600">
                    Tel: {s.contact_phone ?? '—'} · Ref: {s.payment_reference ?? '—'} · {new Date(s.created_at).toLocaleString('es')}
                  </p>
                  {s.receiptUrl && (
                    isPdf
                      ? <a href={s.receiptUrl} target="_blank" className="mt-2 text-blue-600 underline">Abrir boleta (PDF)</a>
                      : // eslint-disable-next-line @next/next/no-img-element
                        <a href={s.receiptUrl} target="_blank"><img src={s.receiptUrl} alt="Boleta" className="mt-2 max-h-72 rounded border" /></a>
                  )}
                </div>
                <div className="flex flex-col gap-3">
                  <form action={approveSignup} className="flex flex-col gap-2">
                    <input type="hidden" name="id" value={s.id} />
                    <label className="text-sm">Monto que recibí</label>
                    <input name="amount" type="number" step="0.01" min="0" defaultValue={expected} className="rounded border p-2" />
                    <button className="rounded bg-green-600 p-2 text-white">Aprobar y activar</button>
                  </form>
                  <form action={rejectSignup} className="flex flex-col gap-2">
                    <input type="hidden" name="id" value={s.id} />
                    <input name="reason" placeholder="Motivo del rechazo" className="rounded border p-2" />
                    <button className="rounded border border-red-600 p-2 text-red-600">Rechazar</button>
                  </form>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Gimnasios ({gyms.length})</h2>
        {gyms.length === 0 ? (
          <p>Todavía no hay gimnasios.</p>
        ) : (
          <ul className="flex flex-col divide-y">
            {gyms.map((g) => (
              <li key={g.id} className="py-2">
                {g.name} · {g.service_status} · vence: {g.service_expires_on ?? 'sin fecha'}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}