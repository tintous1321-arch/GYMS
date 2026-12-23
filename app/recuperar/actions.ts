'use server'

import { redirect } from 'next/navigation'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

// Paso 1: pedir el código al correo
export async function pedirCodigo(_prev: string, fd: FormData): Promise<string> {
  const email = String(fd.get('email') ?? '').trim()
  const captchaToken = String(fd.get('captchaToken') ?? '') || undefined
  if (!email) return 'Escribe tu correo'

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email, { captchaToken })
  if (error) {
    console.error('resetPasswordForEmail:', error.status, error.code, error.message)
    const msg = error.message.toLowerCase()
    if (msg.includes('captcha')) return 'No pudimos verificar que eres una persona. Inténtalo de nuevo.'
    if (error.status === 429 || error.code === 'over_email_send_rate_limit')
      return 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'
    return 'No se pudo enviar el código. Intenta de nuevo.'
  }
  // Se comprueba después del envío: así cada consulta exige pasar el captcha.
  // La clave secreta solo se usa aquí, en el servidor.
  const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!)
  const { data: existe, error: checkError } = await admin.rpc('email_registered', { p_email: email })
  if (checkError) console.error('email_registered:', checkError.code, checkError.message)
  else if (!existe) return 'Este correo no está registrado.'
  redirect(`/recuperar/codigo?email=${encodeURIComponent(email)}`)
}

// Paso 2: comprobar el código. Si es correcto, pasa a elegir la contraseña.
export async function verificarCodigo(_prev: string, fd: FormData): Promise<string> {
  const email = String(fd.get('email') ?? '').trim()
  const token = String(fd.get('token') ?? '').replace(/\s/g, '')
  if (!/^\d{6,10}$/.test(token)) return 'Escribe el código completo del correo'

  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({ email, token, type: 'recovery' })
  if (error) {
    console.error('verifyOtp recovery:', error.status, error.code, error.message)
    return 'Código incorrecto o vencido. Revísalo o pide uno nuevo.'
  }
  redirect('/recuperar/nueva')
}

// Paso 3: elegir la nueva contraseña (solo con la sesión que da el código)
export async function cambiarClave(_prev: string, fd: FormData): Promise<string> {
  const password = String(fd.get('password') ?? '')
  const confirm = String(fd.get('confirm') ?? '')
  if (password.length < 8) return 'La contraseña debe tener al menos 8 caracteres'
  if (password !== confirm) return 'Las contraseñas no coinciden'

  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const viaCodigo = data?.claims?.amr?.some((a) => (typeof a === 'string' ? a : a.method) === 'otp')
  if (!viaCodigo) redirect('/recuperar')

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    console.error('updateUser:', error.status, error.code, error.message)
    if (error.code === 'same_password') return 'La nueva contraseña debe ser distinta a la anterior.'
    if (error.code === 'weak_password') return 'La contraseña es muy débil. Usa letras, números y más caracteres.'
    return 'No se pudo cambiar la contraseña. Intenta de nuevo.'
  }
  redirect('/')
}