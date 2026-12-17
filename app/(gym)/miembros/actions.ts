'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'

const text = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? '').trim()
  return v === '' ? null : v
}

function memberFields(f: FormData) {
  return {
    full_name: String(f.get('full_name') ?? '').trim(),
    phone: text(f, 'phone'),
    document_id: text(f, 'document_id'),
    email: text(f, 'email'),
    notes: text(f, 'notes'),
    birth_date: text(f, 'birth_date'),
    gender: text(f, 'gender'),
    address: text(f, 'address'),
    emergency_name: text(f, 'emergency_name'),
    emergency_phone: text(f, 'emergency_phone'),
  }
}

export async function createMember(_prev: string, formData: FormData) {
  const ctx = await requireTenant()
  const fields = memberFields(formData)
  if (!fields.full_name) return 'El nombre es obligatorio'

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('members')
    .insert({ tenant_id: ctx.tenantId, ...fields })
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
  const fields = memberFields(formData)
  if (!fields.full_name) return 'El nombre es obligatorio'

  const supabase = await createClient()
  const { error } = await supabase.from('members').update(fields).eq('id', id)
  if (error) {
    console.error('updateMember:', error.code, error.message)
    return 'No se pudo guardar'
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