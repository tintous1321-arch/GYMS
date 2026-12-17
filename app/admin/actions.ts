'use server'

import { revalidatePath } from 'next/cache'
import { requireSuperadmin } from '@/lib/auth/superadmin'
import { createClient } from '@/lib/supabase/server'

export async function approveSignup(formData: FormData) {
  await requireSuperadmin()
  const id = String(formData.get('id') ?? '')
  const amount = Number(formData.get('amount'))
  if (!id || !Number.isFinite(amount) || amount < 0) return

  const supabase = await createClient()
  const { error } = await supabase.rpc('approve_signup', { p_request: id, p_amount: amount })
  if (error) console.error('approve_signup:', error.code, error.message)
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