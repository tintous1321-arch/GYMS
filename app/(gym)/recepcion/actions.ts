'use server'

import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'

export type CheckInResult = {
  allowed?: boolean
  reason?: string | null
  name?: string | null
  photo_url?: string | null
  ends_on?: string | null
  days_left?: number | null
  error?: string
  at?: number
}

export async function checkIn(_prev: CheckInResult, formData: FormData): Promise<CheckInResult> {
  const code = String(formData.get('code') ?? '').trim()
  if (!code) return { error: 'Escanea o escribe un código', at: Date.now() }

  const ctx = await requireTenant()
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('check_in', {
    p_tenant: ctx.tenantId,
    p_code: code,
    p_branch: ctx.branchId,
  })

  if (error) {
    console.error('check_in:', error.code, error.message)
    return { error: error.message, at: Date.now() }
  }
  return { ...(data as CheckInResult), at: Date.now() }
}