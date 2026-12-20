'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { login } from './actions'
import Turnstile from '@/components/turnstile'

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, '')

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form action={action} className="flex w-full max-w-sm flex-col gap-4">
        <h1 className="text-2xl font-bold">Iniciar sesión</h1>
        <input name="email" type="email" placeholder="Correo" required
          className="rounded border p-3" />
        <input name="password" type="password" placeholder="Contraseña" required
          className="rounded border p-3" />
        <Turnstile resetSignal={error} />
        {error && <p className="text-red-500">{error}</p>}
        <button disabled={pending}
          className="rounded bg-blue-600 p-3 text-white disabled:opacity-50">
          {pending ? 'Entrando...' : 'Entrar'}
        </button>
        <Link href="/recuperar" className="text-center text-sm text-gray-500 underline">¿Olvidaste tu contraseña?</Link>
      </form>
    </main>
  )
}