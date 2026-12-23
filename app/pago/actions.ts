'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { PLANS } from '@/lib/site'

export async function submitReceipt(requestId: string, path: string, reference: string) {
  const supabase = await createClient()
  const { error } = await supabase.rpc('submit_receipt', {
    p_request: requestId,
    p_path: path,
    p_reference: reference || null,
  })
  if (error) {
    console.error('submit_receipt:', error.code, error.message)
    return 'No se pudo enviar la boleta. Intenta de nuevo.'
  }
  revalidatePath('/pago')
  revalidatePath('/suscripcion')
  return ''
}

export async function crearSolicitud(_prev: string, fd: FormData): Promise<string> {
  const gym = String(fd.get('gym_name') ?? '').trim()
  const phone = String(fd.get('phone') ?? '').trim()
  const plan = String(fd.get('plan') ?? '')
  const months = Number(fd.get('months') ?? 1)
  if (gym.length < 2) return 'Escribe el nombre de tu gimnasio'
  if (!PLANS.some((p) => p.id === plan)) return 'Elige un plan'
  if (!Number.isInteger(months) || months < 1 || months > 12) return 'Meses no válidos'

  const supabase = await createClient()
  const { error } = await supabase.rpc('request_signup', {
    p_gym_name: gym, p_phone: phone || null, p_plan: plan, p_months: months,
  })
  if (error) {
    console.error('request_signup:', error.code, error.message)
    return error.message
  }
  revalidatePath('/pago')
  return ''
}