'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { ensureCashOpen } from '@/lib/caja/status'
import { parseMoney } from '@/lib/format'

export async function retirarEfectivo(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner' || !ctx.canWrite) return 'No tienes permiso'
  const leave = parseMoney(String(fd.get('leave') ?? ''))
  if (!Number.isFinite(leave) || leave < 0) return 'Monto no válido'
  const supabase = await createClient()
  const { error } = await supabase.rpc('register_withdrawal', {
    p_tenant: ctx.tenantId, p_leave: leave, p_note: String(fd.get('note') ?? '').trim() || null,
  })
  if (error) {
    console.error('register_withdrawal:', error.code, error.message)
    return error.message
  }
  revalidatePath('/caja')
  return 'Retiro registrado'
}

export async function registrarGasto(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  const category = String(fd.get('category') ?? '').trim()
  const description = String(fd.get('description') ?? '').trim()
  const amount = parseMoney(String(fd.get('amount') ?? ''))
  if (!category || !description) return 'Completa categoría y descripción'
  if (!Number.isFinite(amount) || amount <= 0) return 'Monto no válido'
  const supabase = await createClient()
  const caja = await ensureCashOpen(supabase, ctx)
  if (caja.error) return caja.error
  const { error } = await supabase.rpc('register_expense', {
    p_tenant: ctx.tenantId, p_category: category, p_description: description,
    p_amount: amount, p_from_cash: true,
  })
  if (error) {
    console.error('register_expense:', error.code, error.message)
    return error.message
  }
  revalidatePath('/caja')
  return 'Gasto registrado'
}