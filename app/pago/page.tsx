import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { isSuperadmin } from '@/lib/auth/superadmin'
import { getTenantContext } from '@/lib/tenant/context'
import { PLANS, SITE, money, planById } from '@/lib/site'
import { logout } from '../login/actions'
import ReceiptUpload from './receipt-upload'

export default async function PagoPage() {
  const supabase = await createClient()
  const { data: u } = await supabase.auth.getUser()
  const user = u.user
  if (!user) redirect('/login')
  if (await isSuperadmin()) redirect('/admin')
  if (await getTenantContext()) redirect('/recepcion')

  const latest = async () => {
    const { data } = await supabase
      .from('signup_requests')
      .select('id, gym_name, service_plan, months, status, reject_reason')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
    return data?.[0] ?? null
  }

  let req = await latest()
  if (!req) {
    // Cuenta creada con confirmación de correo: la solicitud se crea aquí con los datos guardados
    const m = user.user_metadata ?? {}
    if (m.gym_name && PLANS.some((p) => p.id === m.plan)) {
      const { error } = await supabase.rpc('request_signup', {
        p_gym_name: m.gym_name, p_phone: m.phone ?? null, p_plan: m.plan, p_months: Number(m.months) || 1,
      })
      if (error) console.error('request_signup:', error.code, error.message)
      req = await latest()
    }
  }

  const plan = planById(req?.service_plan)
  const total = plan && req ? plan.price * req.months : 0

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Activa tu gimnasio</h1>
        <form action={logout}><button className="rounded border px-3 py-1 text-sm">Salir</button></form>
      </header>

      {!req && (
        <div className="rounded border p-5">
          <p>Tu cuenta aún no tiene un gimnasio asignado ni una solicitud de alta.</p>
          <p className="mt-2 text-sm text-gray-600">
            Escríbenos por <a className="underline" href={`https://wa.me/${SITE.whatsapp}`}>WhatsApp</a> o{' '}
            <Link className="underline" href="/registro">crea una solicitud nueva</Link>.
          </p>
        </div>
      )}

      {req && (req.status === 'awaiting_payment' || req.status === 'rejected') && (
        <>
          {req.status === 'rejected' && (
            <p className="rounded bg-red-50 p-4 text-red-800">
              Tu pago fue rechazado{req.reject_reason ? `: ${req.reject_reason}` : '.'} Sube una nueva boleta.
            </p>
          )}
          <section className="rounded border p-5">
            <p className="font-semibold">{req.gym_name}</p>
            <p className="text-gray-600">Plan {plan?.name} · {req.months} {req.months === 1 ? 'mes' : 'meses'}</p>
            <p className="mt-2 text-3xl font-extrabold">{money(total)}</p>
          </section>
          <section className="rounded border p-5">
            <h2 className="font-semibold">1. Haz la transferencia o depósito</h2>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-gray-500">Banco</dt><dd>{SITE.bank.bank}</dd>
              <dt className="text-gray-500">Cuenta</dt><dd>{SITE.bank.account} ({SITE.bank.type})</dd>
              <dt className="text-gray-500">A nombre de</dt><dd>{SITE.bank.holder}</dd>
              <dt className="text-gray-500">Monto</dt><dd>{money(total)}</dd>
            </dl>
          </section>
          <section className="rounded border p-5">
            <h2 className="mb-3 font-semibold">2. Sube tu boleta</h2>
            <ReceiptUpload requestId={req.id} userId={user.id} />
          </section>
        </>
      )}

      {req?.status === 'submitted' && (
        <div className="rounded bg-blue-50 p-5 text-blue-900">
          <p className="font-semibold">Recibimos tu boleta</p>
          <p className="mt-1 text-sm">Estamos verificando tu pago. Cuando lo aprobemos, entra de nuevo y verás tu gimnasio activo.</p>
        </div>
      )}
    </main>
  )
}