import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { TenantContext } from '@/lib/tenant/context'

// Lo que devuelve my_cash_status() en la base (migración 0009)
export type CashStatus =
  | { open: false; last_counted: number | null }
  | {
      open: true
      session_id: string
      opened_at: string
      opening: number
      last_counted: number | null
      cash: number
      transfer: number
      card: number
      other: number
      expenses: number
      expected: number // efectivo que debería haber ahora en la caja
    }

export async function getCashStatus(supabase: SupabaseClient, ctx: TenantContext): Promise<CashStatus | null> {
  const { data, error } = await supabase.rpc('my_cash_status', { p_tenant: ctx.tenantId })
  if (error) {
    console.error('my_cash_status:', error.code, error.message)
    return null
  }
  return data as CashStatus
}

// Quien cobra o registra un gasto no tiene que abrir la caja a mano:
// si no la tiene abierta, se abre sola con el efectivo del último conteo.
export async function ensureCashOpen(
  supabase: SupabaseClient,
  ctx: TenantContext,
): Promise<{ error?: string }> {
  const status = await getCashStatus(supabase, ctx)
  if (!status) return { error: 'No se pudo consultar la caja' }
  if (status.open) return {}

  const { error } = await supabase.rpc('open_cash_session', {
    p_tenant: ctx.tenantId, p_opening: null, p_branch: ctx.branchId,
  })
  if (error) {
    // doble clic o dos pestañas a la vez: si ya quedó abierta, seguimos
    const again = await getCashStatus(supabase, ctx)
    if (again?.open) return {}
    console.error('open_cash_session:', error.code, error.message)
    return { error: error.message }
  }
  return {}
}