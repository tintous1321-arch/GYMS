import 'server-only'
import { isSuperadmin } from '@/lib/auth/superadmin'
import { getTenantContext } from '@/lib/tenant/context'

/** A dónde debe ir un usuario con sesión según quién es. */
export async function homePath(): Promise<string> {
  if (await isSuperadmin()) return '/admin'
  if (await getTenantContext()) return '/recepcion'
  return '/pago'
}