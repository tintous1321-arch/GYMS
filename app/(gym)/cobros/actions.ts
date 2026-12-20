'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'

export type CobroState = { error?: string; ok?: string; at?: number }

// memberId = null  -> pase por día anónimo
export async function cobrar(memberId: string | null, _prev: CobroState, fd: FormData): Promise<CobroState> {
  const ctx = await requireTenant()
  const plan = String(fd.get('plan') ?? '')
  const method = String(fd.get('method') ?? 'cash')
  const reference = String(fd.get('reference') ?? '').trim() || null
  const requestId = String(fd.get('requestId') ?? '') || null
  const rawAmount = String(fd.get('amount') ?? '').trim()
  const amount = ctx.role === 'owner' && rawAmount !== '' ? Number(rawAmount) : null

  if (!plan) return { error: 'Elige un plan', at: Date.now() }
  if (!['cash', 'transfer', 'card', 'other'].includes(method)) return { error: 'Método no válido', at: Date.now() }
  if (amount !== null && (!Number.isFinite(amount) || amount < 0)) return { error: 'Monto no válido', at: Date.now() }

  const supabase = await createClient()
  const { data, error } = await supabase.rpc('register_payment', {
    p_tenant: ctx.tenantId,
    p_plan: plan,
    p_member: memberId,
    p_method: method,
    p_amount: amount,
    p_reference: reference,
    p_request_id: requestId,
  })
  if (error) {
    console.error('register_payment:', error.code, error.message)
    return { error: error.message, at: Date.now() }
  }
  revalidatePath('/caja')
  if (memberId) revalidatePath(`/miembros/${memberId}`)
  const r = data as { repeated?: boolean; ends_on?: string }
  return {
    ok: r.repeated ? 'Este cobro ya estaba registrado.' : r.ends_on ? `Cobro registrado. Vigente hasta ${r.ends_on}.` : 'Cobro registrado.',
    at: Date.now(),
  }
}

export async function anularPago(paymentId: string, memberId: string, _prev: string, fd: FormData): Promise<string> {
  await requireTenant()
  const reason = String(fd.get('reason') ?? '').trim()
  if (reason.length < 3) return 'Escribe el motivo'
  const supabase = await createClient()
  const { error } = await supabase.rpc('void_payment', { p_payment: paymentId, p_reason: reason })
  if (error) {
    console.error('void_payment:', error.code, error.message)
    return error.message
  }
  revalidatePath(`/miembros/${memberId}`)
  revalidatePath('/caja')
  return 'Anulado'
}