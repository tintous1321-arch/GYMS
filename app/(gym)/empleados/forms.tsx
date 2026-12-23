'use client'

import { useActionState } from 'react'
import { crearEmpleado, cambiarClaveEmpleado, confirmarEmpleado, reenviarCodigo } from './actions'
import Turnstile from '@/components/turnstile'

export function NewEmployee() {
  const [msg, action, pending] = useActionState(crearEmpleado, '')
  return (
    <form action={action} className="card flex flex-col gap-3">
      <h2 className="font-semibold text-slate-900">Nuevo cajero</h2>
      <input name="name" required placeholder="Nombre" className="input" />
      <input name="email" type="email" required autoComplete="off" placeholder="Correo" className="input" />
      <input name="password" type="password" required minLength={8} autoComplete="new-password"
        placeholder="Contraseña (mínimo 8)" className="input" />
      <Turnstile resetSignal={msg} />
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
      <button disabled={pending} className="btn-primary">{pending ? 'Creando...' : 'Crear cuenta'}</button>
    </form>
  )
}

export function PasswordForm({ id }: { id: string }) {
  const [msg, action, pending] = useActionState(cambiarClaveEmpleado, '')
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <input name="password" type="password" required minLength={8} autoComplete="new-password"
        placeholder="Nueva contraseña" className="input max-w-56" />
      <button disabled={pending} className="btn-ghost px-3 py-1.5">Cambiar</button>
      {msg && <span className="text-sm text-slate-600">{msg}</span>}
    </form>
  )
}

export function ConfirmForm({ id }: { id: string }) {
  const [error, confirm, confirming] = useActionState(confirmarEmpleado, '')
  const [info, resend, resending] = useActionState(reenviarCodigo, '')
  return (
    <div className="flex flex-col gap-2">
      <form action={confirm} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={id} />
        <input name="token" inputMode="numeric" maxLength={10} required placeholder="Código del correo" className="input max-w-56" />
        <button disabled={confirming} className="btn-primary px-3 py-1.5">Confirmar</button>
        {error && <span className="text-sm text-red-600">{error}</span>}
      </form>
      <form action={resend} className="flex flex-col items-start gap-2">
        <input type="hidden" name="id" value={id} />
        <Turnstile resetSignal={info} />
        <button disabled={resending} className="text-sm underline">Reenviar código</button>
        {info && <span className="text-sm text-slate-600">{info}</span>}
      </form>
    </div>
  )
}