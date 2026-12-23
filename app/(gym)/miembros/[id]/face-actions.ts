'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'

export async function saveFace(memberId: string, descriptor: number[]) {
  await requireTenant()
  const supabase = await createClient()
  const { error } = await supabase.rpc('enroll_face', { p_member: memberId, p_descriptor: descriptor })
  if (error) {
    console.error('enroll_face:', error.code, error.message)
    return 'No se pudo guardar el rostro.'
  }
  revalidatePath(`/miembros/${memberId}`)
  return ''
}

export async function deleteFace(memberId: string) {
  await requireTenant()
  const supabase = await createClient()
  const { error } = await supabase.rpc('remove_face', { p_member: memberId })
  if (error) {
    console.error('remove_face:', error.code, error.message)
    return 'No se pudo borrar el rostro.'
  }
  revalidatePath(`/miembros/${memberId}`)
  return ''
}