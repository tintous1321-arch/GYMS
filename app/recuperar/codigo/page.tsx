'use client'

import { Suspense, useActionState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { verificarCodigo } from '../actions'

function Form() {
  const email = useSearchParams().get('email') ?? ''
  const [error, action, pending] = useActionState(verificarCodigo, '')
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form action={action} className="flex w-full max-w-sm flex-col gap-3">
        <h1 className="text-2xl font-bold">Escribe el código</h1>
        <p className="text-gray-500">
          Si <strong>{email || 'tu correo'}</strong> tiene cuenta, te enviamos un código.
        </p>
        <input type="hidden" name="email" value={email} />
        <input name="token" inputMode="numeric" autoComplete="one-time-code" maxLength={10} required autoFocus
          placeholder="Código del correo" className="rounded border p-3 text-center text-xl tracking-widest" />
        {error && <p className="text-red-600">{error}</p>}
        <button disabled={pending} className="rounded bg-blue-600 p-3 text-white disabled:opacity-50">
          {pending ? 'Verificando...' : 'Verificar código'}
        </button>
        <Link href="/recuperar" className="text-center text-sm text-gray-500 underline">Pedir otro código</Link>
      </form>
    </main>
  )
}

export default function CodigoPage() {
  return <Suspense><Form /></Suspense>
}