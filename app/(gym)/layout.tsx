import { requireTenant } from '@/lib/tenant/context'
import { createClient } from '@/lib/supabase/server'
import { diffDays, todayGT } from '@/lib/format'
import { logout } from '../login/actions'
import GymShell from './gym-shell'
import ShiftBar from './turno/shift-bar'
import Switcher from './sucursales/switcher'
import Alertas from './alertas/alertas'

export default async function GymLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireTenant()
  const supabase = await createClient()
  const [{ data: tenant }, { data: all }, { data: mine }] = await Promise.all([
    supabase.from('tenants').select('service_expires_on').eq('id', ctx.tenantId).maybeSingle(),
    supabase.from('branches').select('id, name').eq('tenant_id', ctx.tenantId).eq('active', true).order('created_at'),
    supabase.from('staff_branches').select('branch_id').eq('tenant_id', ctx.tenantId).eq('user_id', ctx.userId),
  ])
  const allowed = new Set((mine ?? []).map((m) => m.branch_id))
  const branches = (all ?? []).filter((b) => ctx.role === 'owner' || allowed.has(b.id) || b.id === ctx.branchId)
  const expires = tenant?.service_expires_on
  return (
    <GymShell
      bell={ctx.role === 'owner' ? <Alertas tenantId={ctx.tenantId} /> : null}
      tenantName={ctx.tenantName}
      email={ctx.email}
      role={ctx.role}
      canWrite={ctx.canWrite}
      daysLeft={expires ? diffDays(todayGT(), expires) : null}
      logoutAction={logout}
      switcher={ctx.role === 'owner' && (all?.length ?? 0) > 1 ? <Switcher branches={branches} current={ctx.branchId ?? ''} /> : null}
    >
      {/* la llave reinicia los formularios al cambiar de sucursal */}
      <div key={ctx.branchId}>
        {ctx.role !== 'owner' && ctx.canWrite && <ShiftBar tenantId={ctx.tenantId} />}
        {children}
      </div>
    </GymShell>
  )
}