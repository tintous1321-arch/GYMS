'use client'

import { useActionState } from 'react'
import { cambiarClave } from '../actions'

export default function NuevaClavePage() {
  const [error, action, pending] = useActionState(cambiarClave, '')
  const input = 'rounded border p-3'
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form action={action} className="flex w-full max-w-sm flex-col gap-3">
        <h1 className="text-2xl font-bold">Nueva contraseña</h1>
        <p className="text-gray-500">Código verificado. Elige tu nueva contraseña.</p>
        <input name="password" type="password" minLength={8} required autoFocus
          placeholder="Nueva contraseña (mínimo 8)" className={input} />
        <input name="confirm" type="password" minLength={8} required
          placeholder="Repite la contraseña" className={input} />
        {error && <p className="text-red-600">{error}</p>}
        <button disabled={pending} className="rounded bg-blue-600 p-3 text-white disabled:opacity-50">
          {pending ? 'Guardando...' : 'Cambiar contraseña'}
        </button>
      </form>
    </main>
  )
}