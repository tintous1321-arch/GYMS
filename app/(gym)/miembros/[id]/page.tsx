import { notFound } from 'next/navigation'
import QRCode from 'qrcode'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import MemberForm from '../member-form'
import { updateMember, setMemberStatus } from '../actions'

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
  const ends = ms?.[0]?.ends_on as string | undefined

  const qr = await QRCode.toString(m.member_code, { type: 'svg', margin: 1, width: 180 })

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex flex-col items-center gap-1">
          <div dangerouslySetInnerHTML={{ __html: qr }} />
          <code className="text-sm">{m.member_code}</code>
        </div>
        <div>
          <h1 className="text-2xl font-bold">{m.full_name}</h1>
          <p className="text-sm text-gray-600">
            Estado: {m.status === 'active' ? 'activo' : 'inactivo'} ·{' '}
            {ends ? `membresía hasta ${ends}` : 'sin membresía'}
          </p>
          {ctx.canWrite && (
            <form action={setMemberStatus.bind(null, id, m.status === 'active' ? 'inactive' : 'active')} className="mt-2">
              <button className="rounded border px-3 py-1 text-sm">
                {m.status === 'active' ? 'Desactivar' : 'Reactivar'}
              </button>
            </form>
          )}
        </div>
      </div>

      {ctx.canWrite && (
        <MemberForm action={updateMember.bind(null, id)} initial={m} submitLabel="Guardar cambios" />
      )}
    </main>
  )
}