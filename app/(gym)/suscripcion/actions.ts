'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { PLANS } from '@/lib/site'

export async function solicitarRenovacion(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') return 'Solo el dueño puede renovar'
  const plan = String(fd.get('plan') ?? '')
  const months = Number(fd.get('months') ?? 1)
  if (!PLANS.some((p) => p.id === plan)) return 'Elige un plan'
  if (!Number.isInteger(months) || months < 1 || months > 12) return 'Meses no válidos'

  const supabase = await createClient()
  const { error } = await supabase.rpc('request_renewal', { p_plan: plan, p_months: months })
  if (error) {
    console.error('request_renewal:', error.code, error.message)
    return 'No se pudo crear la solicitud. Intenta de nuevo.'
  }
  revalidatePath('/suscripcion')
  return ''
}