'use server'

import { revalidatePath } from 'next/cache'
import { requireSuperadmin } from '@/lib/auth/superadmin'
import { createClient } from '@/lib/supabase/server'
import { sendEmail } from '@/lib/email'
import { SITE } from '@/lib/site'

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export async function approveSignup(formData: FormData) {
  await requireSuperadmin()
  const id = String(formData.get('id') ?? '')
  const amount = Number(formData.get('amount'))
  if (!id || !Number.isFinite(amount) || amount < 0) return

  const renewal = formData.get('renewal') === '1'

  const supabase = await createClient()
  const { error } = await supabase.rpc('approve_signup', { p_request: id, p_amount: amount })
  if (error) {
    console.error('approve_signup:', error.code, error.message)
    revalidatePath('/admin')
    return
  }

  // Aviso al cliente. Si el correo falla, la aprobación ya quedó hecha.
  const { data: contact } = await supabase.rpc('signup_contact', { p_request: id })
  const c = contact as { email: string; gym_name: string } | null
  if (c?.email) {
    const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
    await sendEmail(
      c.email,
      renewal ? `Renovación aprobada en ${SITE.name}` : `Tu gimnasio ya está activo en ${SITE.name}`,
      `<h2>${renewal ? '¡Renovación aprobada!' : '¡Tu gimnasio está activo!'}</h2>
       <p>Verificamos tu pago y <strong>${esc(c.gym_name)}</strong> ya puede usar ${esc(SITE.name)}.</p>
       <p>Ingresa con tu correo y la contraseña que creaste:</p>
       <p><a href="${base}/login">${base}/login</a></p>
       <p>Si olvidaste tu contraseña, usa “¿Olvidaste tu contraseña?” en esa pantalla.</p>`,
    )
  }
  revalidatePath('/admin')
}

export async function rejectSignup(formData: FormData) {
  await requireSuperadmin()
  const id = String(formData.get('id') ?? '')
  const reason = String(formData.get('reason') ?? '').trim() || 'Pago no verificado'
  if (!id) return

  const supabase = await createClient()
  const { error } = await supabase.rpc('reject_signup', { p_request: id, p_reason: reason })
  if (error) console.error('reject_signup:', error.code, error.message)
  revalidatePath('/admin')
}