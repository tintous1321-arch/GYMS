'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'

export async function abrirCaja(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  const opening = Number(String(fd.get('opening') ?? '0') || 0)
  if (!Number.isFinite(opening) || opening < 0) return 'Monto no válido'
  const supabase = await createClient()
  const { error } = await supabase.rpc('open_cash_session', {
    p_tenant: ctx.tenantId, p_opening: opening, p_branch: ctx.branchId,
  })
  if (error) {
    console.error('open_cash_session:', error.code, error.message)
    return error.message
  }
  revalidatePath('/caja')
  return ''
}

export async function cerrarCaja(sessionId: string, _prev: string, fd: FormData): Promise<string> {
  await requireTenant()
  const counted = Number(String(fd.get('counted') ?? ''))
  if (!Number.isFinite(counted) || counted < 0) return 'Indica el efectivo contado'
  const notes = String(fd.get('notes') ?? '').trim() || null
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('close_cash_session', {
    p_session: sessionId, p_counted: counted, p_notes: notes,
  })
  if (error) {
    console.error('close_cash_session:', error.code, error.message)
    return error.message
  }
  revalidatePath('/caja')
  const r = data as { expected: number; counted: number; difference: number }
  return `Turno cerrado. Esperado Q${r.expected.toFixed(2)} · contado Q${r.counted.toFixed(2)} · diferencia Q${r.difference.toFixed(2)}`
}

export async function registrarGasto(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  const category = String(fd.get('category') ?? '').trim()
  const description = String(fd.get('description') ?? '').trim()
  const amount = Number(String(fd.get('amount') ?? ''))
  if (!category || !description) return 'Completa categoría y descripción'
  if (!Number.isFinite(amount) || amount <= 0) return 'Monto no válido'
  const supabase = await createClient()
  const { error } = await supabase.rpc('register_expense', {
    p_tenant: ctx.tenantId, p_category: category, p_description: description,
    p_amount: amount, p_from_cash: true,
  })
  if (error) {
    console.error('register_expense:', error.code, error.message)
    return error.message
  }
  revalidatePath('/caja')
  return 'Gasto registrado'
}