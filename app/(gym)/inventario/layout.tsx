import { requireTenant } from '@/lib/tenant/context'
import Tabs from './tabs'

export default async function InventarioLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireTenant()
  return (
    <div className="flex flex-col gap-6">
      <Tabs role={ctx.role} />
      {children}
    </div>
  )
}