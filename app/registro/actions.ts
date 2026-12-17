'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PLANS } from '@/lib/site'

export type RegistroState = { error?: string; info?: string }

export async function registro(_prev: RegistroState, formData: FormData): Promise<RegistroState> {
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  const gym_name = String(formData.get('gym_name') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const plan = String(formData.get('plan') ?? '')
  const months = Number(formData.get('months') ?? 1)
  const captchaToken = String(formData.get('captchaToken') ?? '') || undefined

  if (gym_name.length < 2) return { error: 'Escribe el nombre de tu gimnasio' }
  if (!PLANS.some((p) => p.id === plan)) return { error: 'Elige un plan' }
  if (!Number.isInteger(months) || months < 1 || months > 12) return { error: 'Meses no válidos' }
  if (password.length < 8) return { error: 'La contraseña debe tener al menos 8 caracteres' }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    // Se guardan para crear la solicitud en /pago aunque el correo requiera confirmación
    options: { data: { gym_name, phone, plan, months }, captchaToken },
  })

  if (error) {
    console.error('signUp:', error.status, error.code, error.message)
    const msg = error.message.toLowerCase()
    if (msg.includes('captcha'))
      return { error: 'No pudimos verificar que eres una persona. Inténtalo de nuevo.' }
    if (msg.includes('already') || error.code === 'user_already_exists')
      return { error: 'Ese correo ya está registrado. Inicia sesión.' }
    if (error.code === 'over_email_send_rate_limit' || error.status === 429)
      return { error: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' }
    if (error.code === 'signup_disabled')
      return { error: 'El registro está desactivado temporalmente.' }
    if (error.code === 'weak_password')
      return { error: 'La contraseña es muy débil. Usa letras, números y más caracteres.' }
    if (error.code === 'validation_failed' || msg.includes('invalid'))
      return { error: 'El correo no es válido.' }
    return { error: 'No se pudo crear la cuenta. Intenta de nuevo.' }
  }

  if (data.session) redirect('/pago')
  redirect(`/verificar?email=${encodeURIComponent(email)}`)
}