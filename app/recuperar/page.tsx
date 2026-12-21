'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { pedirCodigo } from './actions'
import Turnstile from '@/components/turnstile'

export default function RecuperarPage() {
  const [error, action, pending] = useActionState(pedirCodigo, '')
  return (
    <main className="auth-page">
      <form action={action} className="auth-card max-w-sm">
        <h1 className="page-title">Recuperar contraseña</h1>
        <p className="text-slate-500">Escribe tu correo y te enviaremos un código para crear una contraseña nueva.</p>
        <input name="email" type="email" placeholder="Correo" required className="input" />
        <Turnstile resetSignal={error} />
        {error && <p className="text-red-600">{error}</p>}
        <button disabled={pending} className="btn-primary w-full py-3">
          {pending ? 'Enviando...' : 'Enviar código'}
        </button>
        <Link href="/login" className="text-center text-sm text-slate-500 underline">Volver a iniciar sesión</Link>
      </form>
    </main>
  )
}