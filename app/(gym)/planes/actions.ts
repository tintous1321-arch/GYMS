'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'

export async function crearPlan(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') return 'Solo el dueño puede crear planes'
  const name = String(fd.get('name') ?? '').trim()
  const price = Number(String(fd.get('price') ?? ''))
  const days = Number(String(fd.get('duration_days') ?? ''))
  const isDayPass = fd.get('is_day_pass') === 'on'
  if (!name) return 'El nombre es obligatorio'
  if (!Number.isFinite(price) || price < 0) return 'Precio no válido'
  if (!Number.isInteger(days) || days < 1) return 'La duración debe ser de al menos 1 día'

  const supabase = await createClient()
  const { error } = await supabase.from('plans').insert({
    tenant_id: ctx.tenantId, name, price, duration_days: days, is_day_pass: isDayPass,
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