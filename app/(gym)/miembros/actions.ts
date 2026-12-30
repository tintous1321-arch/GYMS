'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { parseMemberForm } from '@/lib/members/fields'

export async function createMember(_prev: string, formData: FormData) {
  const ctx = await requireTenant()
  const parsed = parseMemberForm(formData)
  if ('error' in parsed) return parsed.error

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('members')
    .insert({ tenant_id: ctx.tenantId, ...parsed.fields })
    .select('id')
    .single()

  if (error) {
    console.error('createMember:', error.code, error.message)
    return 'No se pudo crear el miembro'
  }
  revalidatePath('/miembros')
  redirect(`/miembros/${data.id}`)
}

export async function updateMember(id: string, _prev: string, formData: FormData) {
  await requireTenant()
  const parsed = parseMemberForm(formData)
  if ('error' in parsed) return parsed.error

  // Solo se actualizan los campos del formulario: los demás datos guardados no se tocan
  const supabase = await createClient()
  const { error } = await supabase.from('members').update(parsed.fields).eq('id', id)
  if (error) {
    console.error('updateMember:', error.code, error.message)
    return error.code === 'P0001' ? error.message : 'No se pudo guardar'
  }
  revalidatePath(`/miembros/${id}`)
  return 'Guardado'
}

export async function setMemberStatus(id: string, status: 'active' | 'inactive') {
  await requireTenant()
  const supabase = await createClient()
  const { error } = await supabase.from('members').update({ status }).eq('id', id)
  if (error) console.error('setMemberStatus:', error.code, error.message)
  revalidatePath(`/miembros/${id}`)
  revalidatePath('/miembros')
}