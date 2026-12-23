import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { SITE, money, planById } from '@/lib/site'
import { fmtDate } from '@/lib/format'
import ReceiptUpload from '@/app/pago/receipt-upload'
import RenewalForm from './renewal-form'

export default async function SuscripcionPage() {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') redirect('/recepcion')
  const supabase = await createClient()

  const [{ data: tenant }, { data: rows }, { data: history }] = await Promise.all([
    supabase.from('tenants').select('service_plan, service_expires_on').eq('id', ctx.tenantId).single(),
    supabase.from('signup_requests')
      .select('id, service_plan, months, status, reject_reason')
      .eq('user_id', ctx.userId).eq('tenant_id', ctx.tenantId).eq('is_renewal', true)
      .order('created_at', { ascending: false }).limit(1),
    supabase.from('subscription_payments')
      .select('id, amount, months, reference, period_to, created_at')
      .eq('tenant_id', ctx.tenantId)
      .order('created_at', { ascending: false }).limit(12),
  ])
  const req = rows?.[0] && rows[0].status !== 'approved' ? rows[0] : null
  const plan = planById(req?.service_plan)
  const total = plan && req ? plan.price * req.months : 0

  return (
    <main className="flex max-w-xl flex-col gap-6">
      <div>
        <h1 className="page-title">Suscripción</h1>
        <p className="page-sub">
          Plan {planById(tenant?.service_plan)?.name ?? tenant?.service_plan}
          {tenant?.service_expires_on ? ` · vence el ${fmtDate(tenant.service_expires_on)}` : ''}
        </p>
      </div>

      {req?.status === 'submitted' ? (
        <p className="card">Recibimos tu boleta. Estamos verificando tu pago.</p>
      ) : (
        <>
          {req?.status === 'rejected' && (
            <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
              Tu pago fue rechazado{req.reject_reason ? `: ${req.reject_reason}` : '.'} Sube una nueva boleta.
            </p>
          )}
          <RenewalForm plan={req?.service_plan ?? tenant?.service_plan ?? 'basic'} months={req?.months ?? 1} />
          {req && (
            <section className="card flex flex-col gap-3">
              <h2 className="font-semibold text-slate-900">Paga {money(total)} y sube tu boleta</h2>
              <p className="text-sm text-slate-600">
                {SITE.bank.bank} · {SITE.bank.account} ({SITE.bank.type}) · {SITE.bank.holder}
              </p>
              <ReceiptUpload key={req.id} requestId={req.id} userId={ctx.userId} />
            </section>
          )}
        </>
      )}

      <section className="card">
        <h2 className="mb-3 font-semibold text-slate-900">Historial de pagos</h2>
        <ul className="flex flex-col divide-y divide-slate-100 text-sm">
          {(history ?? []).map((h) => (
            <li key={h.id} className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-slate-800">
                  {fmtDate(new Date(h.created_at).toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' }))} · {money(Number(h.amount))} · {h.months} {h.months === 1 ? 'mes' : 'meses'}
                </p>
                <p className="text-xs text-slate-500">
                  Cubre hasta el {fmtDate(h.period_to)}{h.reference ? ` · Boleta ${h.reference}` : ''}
                </p>
              </div>
              <span className="badge-ok">Aprobado</span>
            </li>
          ))}
          {(history ?? []).length === 0 && <li className="py-4 text-center text-slate-500">Aún no hay pagos.</li>}
        </ul>
      </section>
    </main>
  )
}