'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { ensureCashOpen } from '@/lib/caja/status'
import { parseMoney } from '@/lib/format'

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