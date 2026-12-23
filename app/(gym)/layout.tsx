import { requireTenant } from '@/lib/tenant/context'
import { createClient } from '@/lib/supabase/server'
import { diffDays, todayGT } from '@/lib/format'
import { logout } from '../login/actions'
import GymShell from './gym-shell'
import ShiftBar from './turno/shift-bar'

export default async function GymLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireTenant()
  const supabase = await createClient()
  const { data: tenant } = await supabase
    .from('tenants').select('service_expires_on').eq('id', ctx.tenantId).maybeSingle()
  const expires = tenant?.service_expires_on
  return (
    <GymShell
      tenantName={ctx.tenantName}
      email={ctx.email}
      role={ctx.role}
      canWrite={ctx.canWrite}
      daysLeft={expires ? diffDays(todayGT(), expires) : null}
      logoutAction={logout}
    >
      {ctx.role === 'staff' && ctx.canWrite && <ShiftBar tenantId={ctx.tenantId} />}
      {children}
    </GymShell>
  )
}