'use client'

import { useActionState } from 'react'
import { cambiarClave } from '../actions'

export default function NuevaClavePage() {
  const [error, action, pending] = useActionState(cambiarClave, '')
  const input = 'input'
  return (
    <main className="auth-page">
      <form action={action} className="auth-card max-w-sm">
        <h1 className="page-title">Nueva contraseña</h1>
        <p className="text-slate-500">Código verificado. Elige tu nueva contraseña.</p>
        <input name="password" type="password" minLength={8} required autoFocus
          placeholder="Nueva contraseña (mínimo 8)" className={input} />
        <input name="confirm" type="password" minLength={8} required
          placeholder="Repite la contraseña" className={input} />
        {error && <p className="text-red-600">{error}</p>}
        <button disabled={pending} className="btn-primary w-full py-3">
          {pending ? 'Guardando...' : 'Cambiar contraseña'}
        </button>
      </form>
    </main>
  )
}