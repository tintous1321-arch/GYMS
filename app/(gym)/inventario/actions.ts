'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { ensureCashOpen } from '@/lib/caja/status'
import { parseMoney } from '@/lib/format'

export async function guardarProducto(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  const id = String(fd.get('id') ?? '')
  // el encargado solo crea; editar es del dueño
  if (ctx.role === 'staff' || (id && ctx.role !== 'owner') || !ctx.canWrite) return 'No tienes permiso'
  const name = String(fd.get('name') ?? '').trim()
  const price = parseMoney(String(fd.get('price') ?? ''))
  const min_stock = Number(fd.get('min_stock') || 0)
  if (!name || !Number.isFinite(price) || price < 0) return 'Revisa el nombre y el precio'
  if (!Number.isInteger(min_stock) || min_stock < 0) return 'El mínimo no es válido'

  const stock = Number(fd.get('stock') || 0)
  if (!Number.isInteger(stock) || stock < 0) return 'La cantidad no es válida'

  const supabase = await createClient()
  const { data, error } = id
    ? await supabase.from('products').update({ name, price, min_stock }).eq('id', id).eq('tenant_id', ctx.tenantId).select('id').single()
    : await supabase.from('products').insert({ tenant_id: ctx.tenantId, name, price, min_stock }).select('id').single()
  if (error) {
    console.error('guardarProducto:', error.code, error.message)
    return 'No se pudo guardar'
  }
  if (!id && stock > 0) {
    const { error: stockError } = await supabase.rpc('move_stock', {
      p_tenant: ctx.tenantId, p_branch: ctx.branchId, p_product: data.id, p_qty: stock, p_kind: 'purchase',
    })
    if (stockError) {
      console.error('move_stock:', stockError.code, stockError.message)
      revalidatePath('/inventario')
      return 'Producto creado, pero sin cantidad. Agrégala en "Administrar".'
    }
  }
  revalidatePath('/inventario')
  return 'Guardado'
}

export async function moverStock(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
    const amount = Number(fd.get('qty'))
  const out = fd.get('direction') === 'out'
  const qty = out ? -amount : amount
  const note = String(fd.get('note') ?? '').trim()
    if (!Number.isInteger(amount) || amount <= 0) return 'Escribe la cantidad'
  if (qty < 0 && !note) return 'Para restar, escribe el motivo'

  const supabase = await createClient()
  const { error } = await supabase.rpc('move_stock', {
    p_tenant: ctx.tenantId, p_branch: ctx.branchId, p_product: String(fd.get('id') ?? ''),
    p_qty: qty, p_kind: qty > 0 ? 'purchase' : 'adjust', p_note: note || null,
  })
  if (error) {
    console.error('move_stock:', error.code, error.message)
    return 'No se pudo actualizar las existencias'
  }
  revalidatePath('/inventario')
  return 'Existencias actualizadas'
}

export async function eliminarProducto(id: string) {
  await requireTenant()
  const supabase = await createClient()
  const { error } = await supabase.rpc('delete_product', { p_product: id })
  if (error) {
    console.error('delete_product:', error.code, error.message)
    return 'No se pudo eliminar'
  }
  revalidatePath('/inventario')
  return ''
}

export async function vender(
  items: { product_id: string; quantity: number }[], method: string, reference: string, requestId: string,
) {
  const ctx = await requireTenant()
  if (!ctx.canWrite) return 'El servicio está suspendido'
  const supabase = await createClient()
  const open = await ensureCashOpen(supabase, ctx)
  if (open.error) return open.error
  const { error } = await supabase.rpc('register_sale', {
    p_tenant: ctx.tenantId, p_items: items, p_method: method,
    p_reference: reference.trim() || null, p_request_id: requestId,
  })
  if (error) {
    console.error('register_sale:', error.code, error.message)
    return error.message
  }
  revalidatePath('/inventario')
    revalidatePath('/caja')
  return ''
}