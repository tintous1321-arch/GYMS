'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { ensureCashOpen } from '@/lib/caja/status'

export type Item = { product_id: string; quantity: number; cost: number; price: number }

export async function registrarCompra(items: Item[], supplier: string, fromCash: boolean): Promise<string> {
  const ctx = await requireTenant()
  if (ctx.role === 'staff' || !ctx.canWrite) return 'No tienes permiso'
  const supabase = await createClient()
  if (fromCash) {
    const caja = await ensureCashOpen(supabase, ctx)
    if (caja.error) return caja.error
  }
  const { error } = await supabase.rpc('register_purchase', {
    p_tenant: ctx.tenantId, p_branch: ctx.branchId, p_items: items,
    p_supplier: supplier, p_note: '', p_from_cash: fromCash,
  })
  if (error) {
    console.error('register_purchase:', error.code, error.message)
    return error.message
  }
  revalidatePath('/compras')
  revalidatePath('/inventario')
  return ''
}

export async function anotarCosto(fd: FormData) {
  await requireTenant()
  const cost = Number(fd.get('cost'))
  if (!Number.isFinite(cost) || cost < 0) return
  const supabase = await createClient()
  const { error } = await supabase.rpc('set_missing_cost', { p_product: String(fd.get('id')), p_cost: cost })
  if (error) console.error('set_missing_cost:', error.code, error.message)
  revalidatePath('/compras')
}