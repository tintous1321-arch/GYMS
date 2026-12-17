import 'server-only'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function isSuperadmin() {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('is_platform_admin')
  return !error && data === true
}

export async function requireSuperadmin() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) redirect('/login')
  if (!(await isSuperadmin())) notFound()
}