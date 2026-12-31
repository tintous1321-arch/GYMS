'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireTenant } from '@/lib/tenant/context'

export async function guardarEmpleado(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireTenant()
  const name = String(fd.get('name') ?? '').trim()
  if (ctx.role !== 'owner' || !ctx.canWrite) return 'No tienes permiso'
  if (!name) return 'Escribe el nombre'
  const supabase = await createClient()
  const { error } = await supabase.rpc('update_staff', {
    p_tenant: ctx.tenantId, p_user: String(fd.get('id') ?? ''), p_name: name,
    p_start: String(fd.get('start') ?? '') || null, p_end: String(fd.get('end') ?? '') || null,
  })
  if (error) {
    console.error('update_staff:', error.code, error.message)
    return 'No se pudo guardar'
  }
  revalidatePath('/empleados')
  return 'Guardado'
}

export async function eliminarEmpleado(userId: string) {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner' || !ctx.canWrite) return 'No tienes permiso'
  const admin = createAdminClient()
  const { data } = await admin.auth.admin.getUserById(userId)
  if (data.user?.app_metadata?.staff_of !== ctx.tenantId) return 'No tienes permiso'

  if (!data.user.email_confirmed_at) {
    // nunca activó la cuenta (por ejemplo, correo mal escrito): se borra del todo
    const { error } = await admin.auth.admin.deleteUser(userId)
    if (error) {
      console.error('deleteUser:', error.code, error.message)
      return 'No se pudo eliminar'
    }
  } else {
    // cuenta activada: solo se da de baja, para que el historial conserve su nombre
    const supabase = await createClient()
    const { error: removeError } = await supabase.rpc('remove_staff', { p_tenant: ctx.tenantId, p_user: userId })
    if (removeError) {
      console.error('remove_staff:', removeError.code, removeError.message)
      return 'No se pudo eliminar'
    }
    // bloquea el acceso y libera el correo
    const { error: banError } = await admin.auth.admin.updateUserById(userId, {
      email: `eliminado-${userId}@eliminado.invalid`, email_confirm: true, ban_duration: '876000h',
    })
    if (banError) console.error('ban:', banError.code, banError.message)
  }
  revalidatePath('/empleados')
  return ''
}