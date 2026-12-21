'use client'

import { Suspense, useActionState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { verificar, reenviar, type VerificarState } from './actions'
import Turnstile from '@/components/turnstile'

function Form() {
  const email = useSearchParams().get('email') ?? ''
  const [state, action, pending] = useActionState<VerificarState, FormData>(verificar, {})
  const [resent, resend, resending] = useActionState<VerificarState, FormData>(reenviar, {})

  return (
    <main className="auth-page">
      <div className="auth-card max-w-sm">
        <h1 className="page-title">Confirma tu correo</h1>
        <p className="text-slate-500">
          Enviamos un código de 6 dígitos a <strong>{email || 'tu correo'}</strong>.
        </p>

        <form action={action} className="flex flex-col gap-3">
          <input type="hidden" name="email" value={email} />
          <input name="token" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
            required autoFocus placeholder="000000"
            className="input text-center text-2xl tracking-[0.5em]" />
          {state.error && <p className="text-red-600">{state.error}</p>}
          <button disabled={pending} className="btn-primary w-full py-3">
            {pending ? 'Verificando...' : 'Verificar'}
          </button>
        </form>

        <form action={resend} className="text-center text-sm">
          <input type="hidden" name="email" value={email} />
          <div className="mb-2 flex justify-center"><Turnstile resetSignal={resent} /></div>
          <button disabled={resending} className="underline disabled:opacity-50">Reenviar código</button>
          {resent.info && <p className="mt-1 text-emerald-600">{resent.info}</p>}
          {resent.error && <p className="mt-1 text-red-600">{resent.error}</p>}
        </form>

        <Link href="/registro" className="text-center text-sm text-slate-500 underline">Volver al registro</Link>
      </div>
    </main>
  )
}

export default function VerificarPage() {
  return <Suspense><Form /></Suspense>
}