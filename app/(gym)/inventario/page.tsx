import { redirect } from 'next/navigation'
import { requireTenant } from '@/lib/tenant/context'

// Las ventas se hacen en Caja; aquí solo se administra
export default async function InventarioPage() {
  const ctx = await requireTenant()
  redirect(ctx.role === 'staff' ? '/caja' : '/inventario/productos')
}