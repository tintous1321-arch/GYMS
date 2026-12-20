'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type VerificarState = { error?: string; info?: string }

export async function verificar(_prev: VerificarState, formData: FormData): Promise<VerificarState> {
  const email = String(formData.get('email') ?? '').trim()
  const token = String(formData.get('token') ?? '').replace(/\s/g, '')

  if (!/^\d{6}$/.test(token)) return { error: 'El código tiene 6 dígitos' }

  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({ email, token, type: 'signup' })
  if (error) {
    console.error('verifyOtp:', error.status, error.code, error.message)
    return { error: 'Código incorrecto o vencido. Pide uno nuevo.' }
  }
  redirect('/pago')
}

export async function reenviar(_prev: VerificarState, formData: FormData): Promise<VerificarState> {
  const email = String(formData.get('email') ?? '').trim()
  const captchaToken = String(formData.get('captchaToken') ?? '') || undefined
  const supabase = await createClient()
  const { error } = await supabase.auth.resend({ type: 'signup', email, options: { captchaToken } })
  if (error) {
    console.error('resend:', error.status, error.code, error.message)
    return { error: 'No se pudo reenviar. Espera un minuto e inténtalo de nuevo.' }
  }
  return { info: 'Te enviamos un código nuevo.' }
}