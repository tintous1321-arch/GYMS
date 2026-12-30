'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'

export async function crearPlan(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') return 'Solo el dueño puede crear planes'
  const name = String(fd.get('name') ?? '').trim()
  const price = Number(String(fd.get('price') ?? ''))
  const isDayPass = fd.get('kind') === 'day'
  const days = isDayPass ? 1 : Number(String(fd.get('duration_days') ?? ''))
  if (!name) return 'El nombre es obligatorio'
  if (!Number.isFinite(price) || price < 0) return 'Precio no válido'
  if (!isDayPass && (!Number.isInteger(days) || days < 5)) return 'Una membresía debe durar al menos 5 días'

  // premium = se vende y da acceso en todas las sucursales; si no, solo en la actual
  const premium = !isDayPass && fd.get('premium') === 'on'

  const supabase = await createClient()
  const { error } = await supabase.from('plans').insert({
    tenant_id: ctx.tenantId, name, price, duration_days: days, is_day_pass: isDayPass,
    all_branches: premium, branch_id: premium ? null : ctx.branchId,
  })
  if (error) {
    console.error('crearPlan:', error.code, error.message)
    return 'No se pudo crear el plan'
  }
  revalidatePath('/planes')
  return 'Plan creado'
}

export async function setPlanActivo(id: string, active: boolean) {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') return
  const supabase = await createClient()
  const { error } = await supabase.from('plans').update({ active }).eq('id', id)
  if (error) console.error('setPlanActivo:', error.code, error.message)
  revalidatePath('/planes')
}
export async function editarPlan(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') return 'Solo el dueño puede editar planes'
  const id = String(fd.get('id') ?? '')
  const name = String(fd.get('name') ?? '').trim()
  const price = Number(String(fd.get('price') ?? ''))
  const isDayPass = fd.get('kind') === 'day'
  const days = isDayPass ? 1 : Number(String(fd.get('duration_days') ?? ''))
  if (!name) return 'El nombre es obligatorio'
  if (!Number.isFinite(price) || price < 0) return 'Precio no válido'
  if (!isDayPass && (!Number.isInteger(days) || days < 5)) return 'Una membresía debe durar al menos 5 días'

  const premium = !isDayPass && fd.get('premium') === 'on'

  const supabase = await createClient()
  const { error } = await supabase.from('plans')
    .update({ name, price, duration_days: days, all_branches: premium, branch_id: premium ? null : ctx.branchId }).eq('id', id).eq('tenant_id', ctx.tenantId)
  if (error) {
    console.error('editarPlan:', error.code, error.message)
    return 'No se pudo guardar'
  }
  revalidatePath('/planes')
  return 'Guardado'
}

export async function eliminarPlan(id: string) {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') return 'Solo el dueño puede eliminar planes'
  const supabase = await createClient()
  const { error } = await supabase.rpc('delete_plan', { p_plan: id })
  if (error) {
    console.error('eliminarPlan:', error.code, error.message)
    return 'No se pudo eliminar'
  }
  revalidatePath('/planes')
  return ''
}