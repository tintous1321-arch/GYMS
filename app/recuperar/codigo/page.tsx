'use client'

import { Suspense, useActionState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { verificarCodigo } from '../actions'

function Form() {
  const email = useSearchParams().get('email') ?? ''
  const [error, action, pending] = useActionState(verificarCodigo, '')
  return (
    <main className="auth-page">
      <form action={action} className="auth-card max-w-sm">
        <h1 className="page-title">Escribe el código</h1>
        <p className="text-slate-500">
          Si <strong>{email || 'tu correo'}</strong> tiene cuenta, te enviamos un código.
        </p>
        <input type="hidden" name="email" value={email} />
        <input name="token" inputMode="numeric" autoComplete="one-time-code" maxLength={10} required autoFocus
          placeholder="Código del correo" className="input text-center text-xl tracking-widest" />
        {error && <p className="text-red-600">{error}</p>}
        <button disabled={pending} className="btn-primary w-full py-3">
          {pending ? 'Verificando...' : 'Verificar código'}
        </button>
        <Link href="/recuperar" className="text-center text-sm text-slate-500 underline">Pedir otro código</Link>
      </form>
    </main>
  )
}

export default function CodigoPage() {
  return <Suspense><Form /></Suspense>
}