'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'

export async function cambiarSucursal(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  const supabase = await createClient()
  const { error } = await supabase.rpc('set_branch', {
    p_tenant: ctx.tenantId, p_branch: String(fd.get('branch') ?? ''),
  })
  if (error) {
    console.error('set_branch:', error.code, error.message)
    return error.message
  }
  revalidatePath('/', 'layout')
  if (fd.get('go')) redirect('/recepcion')
  return ''
}

export async function guardarSucursal(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner' || !ctx.canWrite) return 'No tienes permiso'
  const id = String(fd.get('id') ?? '')
  const name = String(fd.get('name') ?? '').trim()
  const address = String(fd.get('address') ?? '').trim() || null
  if (!name) return 'Escribe el nombre'
  const supabase = await createClient()
  const { error } = id
    ? await supabase.from('branches').update({ name, address }).eq('id', id).eq('tenant_id', ctx.tenantId)
    : await supabase.from('branches').insert({ tenant_id: ctx.tenantId, name, address })
  if (error) {
    console.error('guardarSucursal:', error.code, error.message)
    return error.code === '23505' ? 'Ya tienes una sucursal con ese nombre' : 'No se pudo guardar'
  }
  revalidatePath('/', 'layout')
  return 'Guardado'
}

export async function compartirMiembros(value: boolean) {
  const ctx = await requireTenant()
  const supabase = await createClient()
  const { error } = await supabase.rpc('set_members_all_branches', { p_tenant: ctx.tenantId, p_value: value })
  if (error) console.error('set_members_all_branches:', error.code, error.message)
  revalidatePath('/', 'layout')
}

export async function guardarAcceso(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  const supabase = await createClient()
  const { error } = await supabase.rpc('set_staff_access', {
    p_tenant: ctx.tenantId, p_user: String(fd.get('id') ?? ''),
    p_role: String(fd.get('role') ?? 'staff'), p_branches: fd.getAll('branches').map(String),
  })
  if (error) {
    console.error('set_staff_access:', error.code, error.message)
    return error.code === '23505' ? 'Esa sucursal ya tiene encargado' : error.message
  }
  revalidatePath('/empleados')
  return 'Guardado'
}