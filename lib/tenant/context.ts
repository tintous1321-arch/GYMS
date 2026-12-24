import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type GymRole = 'owner' | 'manager' | 'staff'

export type TenantContext = {
  userId: string
  email: string | undefined
  tenantId: string
  tenantName: string
  role: GymRole
  canWrite: boolean // false cuando el servicio está suspendido o vencido (solo lectura)
  branchId: string | null
}

type MyContext = {
  tenant_id: string
  tenant_name: string | null
  role: GymRole
  can_write: boolean
  branch_id: string | null
} | null

// Una sola consulta a la base (my_context) en vez de cuatro seguidas.
export const getTenantContext = cache(async (): Promise<TenantContext | null> => {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  const claims = auth?.claims
  if (!claims?.sub) return null

  const { data, error } = await supabase.rpc('my_context')
  if (error) {
    console.error('getTenantContext:', error.code, error.message)
    return null
  }
  const c = data as MyContext
  if (!c) return null

  return {
    userId: claims.sub,
    email: typeof claims.email === 'string' ? claims.email : undefined,
    tenantId: c.tenant_id,
    tenantName: c.tenant_name ?? 'Gimnasio',
    role: c.role,
    canWrite: c.can_write === true,
    branchId: c.branch_id,
  }
})

export async function requireTenant(): Promise<TenantContext> {
  const ctx = await getTenantContext()
  if (!ctx) redirect('/pago')
  return ctx
}