import { requireTenant } from '@/lib/tenant/context'
import { logout } from '../login/actions'
import GymShell from './gym-shell'

export default async function GymLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireTenant()
  return (
    <GymShell
      tenantName={ctx.tenantName}
      email={ctx.email}
      role={ctx.role}
      canWrite={ctx.canWrite}
      logoutAction={logout}
    >
      {children}
    </GymShell>
  )
}