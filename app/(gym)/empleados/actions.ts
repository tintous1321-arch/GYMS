'use server'

import { revalidatePath } from 'next/cache'
import { createClient as createPlainClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { requireTenant } from '@/lib/tenant/context'

async function requireOwner() {
  const ctx = await requireTenant()
  return ctx.role === 'owner' && ctx.canWrite ? ctx : null
}

// Solo cuentas creadas por este gimnasio (app_metadata no lo puede cambiar el usuario)
async function isMyEmployee(userId: string, tenantId: string) {
  const { data } = await createAdminClient().auth.admin.getUserById(userId)
  return data.user?.app_metadata?.staff_of === tenantId
}

export async function crearEmpleado(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireOwner()
  if (!ctx) return 'No tienes permiso'
  const name = String(fd.get('name') ?? '').trim()
  const email = String(fd.get('email') ?? '').trim().toLowerCase()
  const password = String(fd.get('password') ?? '')
  if (!name || !email) return 'Escribe el nombre y el correo'
  if (password.length < 8) return 'La contraseña debe tener al menos 8 caracteres'

  const admin = createAdminClient()
  const { data, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: false,
    user_metadata: { name },
    app_metadata: { staff_of: ctx.tenantId },
  })
  if (error) {
    console.error('createUser:', error.code, error.message)
    if (error.code === 'email_exists') return 'Ese correo ya tiene una cuenta. Usa otro.'
    return 'No se pudo crear la cuenta'
  }

  const supabase = await createClient()
  const { error: linkError } = await supabase.rpc('set_staff', { p_tenant: ctx.tenantId, p_user: data.user.id })
  if (linkError) {
    console.error('set_staff:', linkError.code, linkError.message)
    await admin.auth.admin.deleteUser(data.user.id)
    // P0001 = mensaje escrito por la base (por ejemplo, límite de empleados)
    return linkError.code === 'P0001' ? linkError.message : 'No se pudo crear la cuenta'
  }
  const captchaToken = String(fd.get('captchaToken') ?? '') || undefined
  const { error: mailError } = await supabase.auth.resend({ type: 'signup', email, options: { captchaToken } })
  revalidatePath('/empleados')
  if (mailError) {
    console.error('resend:', mailError.code, mailError.message)
    return 'Cuenta creada, pero no se pudo enviar el código. Usa "Reenviar código".'
  }
  return 'Enviamos un código al correo de tu empleado. Escríbelo abajo para activar la cuenta.'
}

export async function confirmarEmpleado(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireOwner()
  const userId = String(fd.get('id') ?? '')
  if (!ctx || !(await isMyEmployee(userId, ctx.tenantId))) return 'No tienes permiso'
  const { data } = await createAdminClient().auth.admin.getUserById(userId)
  const email = data.user?.email
  if (!email) return 'Cuenta no encontrada'

  // Cliente sin cookies: confirmar el código no cierra la sesión del dueño
  const plain = createPlainClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const token = String(fd.get('token') ?? '').replace(/\s/g, '')
  const { error } = await plain.auth.verifyOtp({ email, token, type: 'signup' })
  if (error) {
    console.error('verifyOtp:', error.code, error.message)
    return 'Código incorrecto o vencido'
  }
  revalidatePath('/empleados')
  return ''
}

export async function reenviarCodigo(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireOwner()
  const userId = String(fd.get('id') ?? '')
  if (!ctx || !(await isMyEmployee(userId, ctx.tenantId))) return 'No tienes permiso'
  const { data } = await createAdminClient().auth.admin.getUserById(userId)
  const supabase = await createClient()
  const captchaToken = String(fd.get('captchaToken') ?? '') || undefined
  const { error } = await supabase.auth.resend({ type: 'signup', email: data.user?.email ?? '', options: { captchaToken } })
  if (error) {
    console.error('resend:', error.code, error.message)
    return 'No se pudo reenviar. Espera un minuto.'
  }
  return 'Código enviado'
}

// Solo para cuentas sin confirmar (por ejemplo, un correo mal escrito)
export async function eliminarPendiente(userId: string) {
  const ctx = await requireOwner()
  if (!ctx || !(await isMyEmployee(userId, ctx.tenantId))) return
  const admin = createAdminClient()
  const { data } = await admin.auth.admin.getUserById(userId)
  if (data.user?.email_confirmed_at) return
  const { error } = await admin.auth.admin.deleteUser(userId)
  if (error) console.error('deleteUser:', error.code, error.message)
  revalidatePath('/empleados')
}

export async function cambiarAcceso(userId: string, active: boolean) {
  const ctx = await requireOwner()
  if (!ctx || !(await isMyEmployee(userId, ctx.tenantId))) return
  const supabase = await createClient()
  const { error } = await supabase.rpc('set_staff', { p_tenant: ctx.tenantId, p_user: userId, p_active: active })
  if (error) console.error('set_staff:', error.code, error.message)
  else {
    // además bloquea (o permite) el inicio de sesión
    const { error: banError } = await createAdminClient().auth.admin
      .updateUserById(userId, { ban_duration: active ? 'none' : '876000h' })
    if (banError) console.error('ban:', banError.code, banError.message)
  }
  revalidatePath('/empleados')
}

export async function cambiarClaveEmpleado(_prev: string, fd: FormData): Promise<string> {
  const ctx = await requireOwner()
  const userId = String(fd.get('id') ?? '')
  const password = String(fd.get('password') ?? '')
  if (!ctx || !(await isMyEmployee(userId, ctx.tenantId))) return 'No tienes permiso'
  if (password.length < 8) return 'La contraseña debe tener al menos 8 caracteres'
  const { error } = await createAdminClient().auth.admin.updateUserById(userId, { password })
  if (error) {
    console.error('updateUserById:', error.code, error.message)
    return 'No se pudo cambiar la contraseña'
  }
  return 'Contraseña cambiada'
}