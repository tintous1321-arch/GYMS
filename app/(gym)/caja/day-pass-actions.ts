'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { ensureCashOpen } from '@/lib/caja/status'

export type DayPassState = { ok?: string; error?: string; at?: number }

// Registra un cobro por cada persona del grupo.
export async function cobrarPorDia(_prev: DayPassState, fd: FormData): Promise<DayPassState> {
  const ctx = await requireTenant()
  const plan = String(fd.get('plan') ?? '')
  const method = String(fd.get('method') ?? 'cash')
  const reference = String(fd.get('reference') ?? '').trim()
  const quantity = Number(fd.get('quantity') ?? 1)
  const batch = String(fd.get('batch') ?? '').split(',')
  const fail = (error: string) => ({ error, at: Date.now() })

  if (!plan) return fail('Elige un plan diario')
  if (!['cash', 'transfer', 'card'].includes(method)) return fail('Forma de pago no válida')
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) return fail('Escribe de 1 a 50 clientes')
  if (method !== 'cash' && !reference) return fail('Escribe el número de boleta o autorización')

  const supabase = await createClient()
  const caja = await ensureCashOpen(supabase, ctx)
  if (caja.error) return fail(caja.error)

  let saved = 0
  let problem = ''
  for (let i = 0; i < quantity; i++) {
    // Un grupo puede pagar con una sola boleta: la primera queda exacta (así no se
    // puede volver a usar) y las demás llevan su número dentro del grupo.
    const ref = method === 'cash' ? null : i === 0 ? reference : `${reference} (${i + 1}/${quantity})`
    const { error } = await supabase.rpc('register_payment', {
      p_tenant: ctx.tenantId, p_plan: plan, p_member: null, p_method: method,
      p_amount: null, p_reference: ref, p_request_id: batch[i] || null,
    })
    if (error) {
      console.error('register_payment:', error.code, error.message)
      problem = error.message
      break
    }
    saved++
  }

  revalidatePath('/caja')
  if (saved === quantity) return { ok: saved === 1 ? '1 cliente cobrado.' : `${saved} clientes cobrados.`, at: Date.now() }
  if (saved === 0) return fail(problem)
  return fail(`Solo se guardaron ${saved} de ${quantity}. Cobra los ${quantity - saved} que faltan. (${problem})`)
}