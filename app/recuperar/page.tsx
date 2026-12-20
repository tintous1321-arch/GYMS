'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { pedirCodigo } from './actions'
import Turnstile from '@/components/turnstile'

export default function RecuperarPage() {
  const [error, action, pending] = useActionState(pedirCodigo, '')
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form action={action} className="flex w-full max-w-sm flex-col gap-4">
        <h1 className="text-2xl font-bold">Recuperar contraseña</h1>
        <p className="text-gray-500">Escribe tu correo y te enviaremos un código para crear una contraseña nueva.</p>
        <input name="email" type="email" placeholder="Correo" required className="rounded border p-3" />
        <Turnstile resetSignal={error} />
        {error && <p className="text-red-600">{error}</p>}
        <button disabled={pending} className="rounded bg-blue-600 p-3 text-white disabled:opacity-50">
          {pending ? 'Enviando...' : 'Enviar código'}
        </button>
        <Link href="/login" className="text-center text-sm text-gray-500 underline">Volver a iniciar sesión</Link>
      </form>
    </main>
  )
}