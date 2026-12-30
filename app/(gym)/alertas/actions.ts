'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'

export async function marcarVista(id: string) {
  await requireTenant()
  const supabase = await createClient()
  const { error } = await supabase.rpc('mark_alert_seen', { p_alert: id })
  if (error) console.error('mark_alert_seen:', error.code, error.message)
  revalidatePath('/', 'layout')
}

export async function resolverCambio(id: string, approve: boolean) {
  await requireTenant()
  const supabase = await createClient()
  const { error } = await supabase.rpc('resolve_change', { p_request: id, p_approve: approve })
  if (error) console.error('resolve_change:', error.code, error.message)
  revalidatePath('/', 'layout')
}

export async function pedirCambioNombre(member: string, _prev: string, fd: FormData): Promise<string> {
  await requireTenant()
  const supabase = await createClient()
  const { error } = await supabase.rpc('request_change', {
    p_member: member, p_kind: 'name',
    p_reason: String(fd.get('reason') ?? ''), p_name: String(fd.get('name') ?? ''),
  })
  return error ? error.message : 'Solicitud enviada al dueño'
}