import Link from 'next/link'
import { notFound } from 'next/navigation'
import QRCode from 'qrcode'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { fmtDate, q, vigencia } from '@/lib/format'
import MemberForm from '../member-form'
import { updateMember, setMemberStatus } from '../actions'
import CobroForm, { type PlanOption } from '../../cobros/cobro-form'
import VoidForm from '../../cobros/void-form'
import FaceEnroll from './face'
export default async function MiembroPage({ params }: { params: Promise<{ id: string }> }) {
  const ctx = await requireTenant()
  const { id } = await params
  const supabase = await createClient()

  const { data: m } = await supabase
    .from('members')
    .select('*')
    .eq('id', id)
    .eq('tenant_id', ctx.tenantId)
    .maybeSingle()
  if (!m) notFound()

  const { data: ms } = await supabase
    .from('memberships')
    .select('ends_on')
    .eq('member_id', id)
    .is('voided_at', null)
    .order('ends_on', { ascending: false })
    .limit(1)
  const v = vigencia(ms?.[0]?.ends_on as string | undefined)

  const { data: planRows } = await supabase
    .from('plans')
    .select('id, name, price, duration_days')
    .eq('tenant_id', ctx.tenantId)
    .eq('is_day_pass', false)
    .eq('active', true)
    .or(`branch_id.is.null,branch_id.eq.${ctx.branchId}`)
    .order('name')
  const plans: PlanOption[] = (planRows ?? []).map((p) => ({ ...p, price: Number(p.price) }))

  const { data: pays } = await supabase
    .from('payments')
    .select('id, amount, method, concept, created_at, voids_payment_id')
    .eq('member_id', id)
    .order('created_at', { ascending: false })
    .limit(20)
  const voided = new Set((pays ?? []).map((p) => p.voids_payment_id).filter(Boolean))
  const { data: consent } = await supabase
    .from('biometric_consents')
    .select('id')
    .eq('member_id', id)
    .eq('kind', 'face')
    .is('revoked_at', null)
    .limit(1)
  const qr = await QRCode.toString(m.member_code, { type: 'svg', margin: 0, width: 150, color: { dark: '#000000', light: '#ffffff' } })
  const badge = { none: 'badge-muted', ok: 'badge-ok', soon: 'badge-warn', expired: 'badge-bad' } as const

  return (
    <main className="flex flex-col gap-6">
      <Link href="/miembros" className="text-sm text-slate-500 hover:text-slate-700">← Miembros</Link>

      <section className="card flex flex-wrap items-center gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div dangerouslySetInnerHTML={{ __html: qr }} />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="page-title">{m.full_name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            Código <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">{m.member_code}</code>
            {m.phone ? ` · ${m.phone}` : ''}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={badge[v.kind]}>{v.label}</span>
            {m.status === 'inactive' && <span className="badge-muted">Inactivo</span>}
          </div>
        </div>
        {ctx.canWrite && (
          <form action={setMemberStatus.bind(null, id, m.status === 'active' ? 'inactive' : 'active')}>
            <button className="btn-ghost">{m.status === 'active' ? 'Desactivar' : 'Reactivar'}</button>
          </form>
        )}
      </section>
      {ctx.canWrite && <FaceEnroll memberId={id} enrolled={!!consent?.length} />}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          {ctx.canWrite && m.status === 'active' && (
            <CobroForm memberId={id} plans={plans} isOwner={ctx.role === 'owner'} title="Cobrar membresía" />
          )}

          <section className="card">
            <h2 className="mb-3 font-semibold text-slate-900">Pagos</h2>
            <ul className="flex flex-col divide-y divide-slate-100 text-sm">
              {(pays ?? []).map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                  <span className={`flex-1 ${voided.has(p.id) ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                    {fmtDate(new Date(p.created_at).toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' }))} · {p.concept}
                  </span>
                  <span className={`tabular-nums ${Number(p.amount) < 0 ? 'text-red-600' : 'text-slate-800'}`}>{q(Number(p.amount))}</span>
                  {ctx.role === 'owner' && ctx.canWrite && Number(p.amount) > 0 && !p.voids_payment_id && !voided.has(p.id) && (
                    <VoidForm paymentId={p.id} memberId={id} />
                  )}
                </li>
              ))}
              {(pays ?? []).length === 0 && <li className="py-4 text-center text-slate-500">Sin pagos.</li>}
            </ul>
          </section>
        </div>

        {ctx.canWrite && (
          <section className="card h-fit">
            <h2 className="mb-4 font-semibold text-slate-900">Datos del miembro</h2>
            <MemberForm action={updateMember.bind(null, id)} initial={m} submitLabel="Guardar cambios" />
          </section>
        )}
      </div>
    </main>
  )
}