import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import { todayGT } from '@/lib/format'

export type Movement = {
  id: string
  time: string
  concept: string
  member: string | null
  method: string
  amount: number
  canVoid: boolean
  voided: boolean
}

export type TodaySummary = {
  dayClients: number
  total: number
  cash: number
  transfer: number
  card: number
  expenses: number
  movements: Movement[]
}

// Todo lo cobrado y gastado hoy en el gimnasio, sin importar quién lo registró.
export async function getTodaySummary(
  supabase: SupabaseClient,
  tenantId: string,
  dayPlanIds: string[],
): Promise<TodaySummary | null> {
  const since = `${todayGT()}T00:00:00-06:00`

  const [pays, spent] = await Promise.all([
    supabase.from('payments')
      .select('id, amount, method, concept, created_at, plan_id, voids_payment_id, members!payments_member_id_fkey(full_name)')
      .eq('tenant_id', tenantId).gte('created_at', since)
      .order('created_at', { ascending: false }),
    supabase.from('expenses').select('amount').eq('tenant_id', tenantId).gte('created_at', since),
  ])
  if (pays.error) {
    console.error('getTodaySummary:', pays.error.code, pays.error.message)
    return null
  }

  const rows = pays.data ?? []
  const voided = new Set(rows.map((p) => p.voids_payment_id).filter(Boolean))
  const sum = (method?: string) =>
    rows.filter((p) => !method || p.method === method).reduce((s, p) => s + Number(p.amount), 0)

  return {
    dayClients: rows.filter((p) => Number(p.amount) > 0 && !voided.has(p.id) && dayPlanIds.includes(p.plan_id)).length,
    total: sum(),
    cash: sum('cash'),
    transfer: sum('transfer'),
    card: sum('card'),
    // el empleado puede no tener permiso de ver gastos: en ese caso queda en 0
    expenses: (spent.data ?? []).reduce((s, e) => s + Number(e.amount), 0),
    movements: rows.map((p) => {
      const m = Array.isArray(p.members) ? p.members[0] : p.members
      return {
        id: p.id,
        time: p.created_at,
        concept: p.concept,
        member: m?.full_name ?? null,
        method: p.method,
        amount: Number(p.amount),
        canVoid: Number(p.amount) > 0 && !voided.has(p.id),
        voided: voided.has(p.id),
      }
    }),
  }
}