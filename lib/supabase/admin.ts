import 'server-only'
import { createClient } from '@supabase/supabase-js'

// Usa la clave secreta: solo en el servidor y siempre después de validar permisos
export function createAdminClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}