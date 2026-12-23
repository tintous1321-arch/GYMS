'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { parseMoney } from '@/lib/format'

export async function recibirTurno(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  let found: number | null = null // nulo = sí cuadra
  if (fd.get('mismatch')) {
    found = parseMoney(String(fd.get('found') ?? ''))
    if (!Number.isFinite(found) || found < 0) return 'Escribe cuánto efectivo encontraste'
  }
  const supabase = await createClient()
  const { error } = await supabase.rpc('start_shift', {
    p_tenant: ctx.tenantId, p_found: found, p_note: String(fd.get('note') ?? ''),
  })
  if (error) {
    console.error('start_shift:', error.code, error.message)
    return error.message
  }
  revalidatePath('/', 'layout')
  return ''
}

export async function entregarTurno() {
  const ctx = await requireTenant()
  const supabase = await createClient()
  const { error } = await supabase.rpc('end_shift', { p_tenant: ctx.tenantId })
  if (error) {
    console.error('end_shift:', error.code, error.message)
    return
  }
  await supabase.auth.signOut()
  redirect('/login')
}