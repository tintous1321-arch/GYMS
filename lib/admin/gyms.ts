import 'server-only'
import { requireSuperadmin } from '@/lib/auth/superadmin'
import { createClient } from '@/lib/supabase/server'

export async function getGyms() {
  await requireSuperadmin()

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('tenants')
    .select('id, name, service_status, service_expires_on')
    .order('name')

    if (error) {
    console.error('getGyms:', error.code, error.message)
    throw new Error('No se pudieron cargar los gimnasios')
  }return data
}