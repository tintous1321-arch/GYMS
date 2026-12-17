import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type GymRole = 'owner' | 'staff'

export type TenantContext = {
  userId: string
  email: string | undefined
  tenantId: string
  tenantName: string
  role: GymRole
  canWrite: boolean // false cuando el servicio está suspendido o vencido (solo lectura)
  branchId: string | null
}

export const getTenantContext = cache(async (): Promise<TenantContext | null> => {
  const supabase = await createClient()
  const { data: userData } = await supabase.auth.getUser()
  const user = userData.user
  if (!user) return null

  const { data: rows, error } = await supabase
    .from('tenant_users')
    .select('tenant_id, role, tenants(name)')
    .eq('user_id', user.id)
    .eq('active', true)
    .order('created_at')
    .limit(1)

  if (error) {
    console.error('getTenantContext:', error.code, error.message)
    return null
  }
  const row = rows?.[0]
  if (!row) return null

  const tenant = Array.isArray(row.tenants) ? row.tenants[0] : row.tenants

  const { data: branches } = await supabase
    .from('branches')
    .select('id')
    .eq('tenant_id', row.tenant_id)
    .eq('active', true)
    .order('created_at')
    .limit(1)

  // La base decide: servicio no suspendido y dentro del vencimiento + 5 días de gracia
  const { data: canWrite } = await supabase.rpc('tenant_can_write', { p_tenant: row.tenant_id })

  return {
    userId: user.id,
    email: user.email,
    tenantId: row.tenant_id,
    tenantName: tenant?.name ?? 'Gimnasio',
    role: row.role as GymRole,
    canWrite: canWrite === true,
    branchId: branches?.[0]?.id ?? null,
  }
})

export async function requireTenant(): Promise<TenantContext> {
  const ctx = await getTenantContext()
  if (!ctx) redirect('/pago')
  return ctx
}