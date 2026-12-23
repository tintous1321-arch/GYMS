'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { login } from './actions'
import Turnstile from '@/components/turnstile'

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, '')

  return (
    <main className="auth-page">
      <form action={action} className="auth-card max-w-sm">
        <h1 className="page-title">Iniciar sesión</h1>
        <input name="email" type="email" placeholder="Correo" required
          className="input" />
        <input name="password" type="password" placeholder="Contraseña" required
          className="input" />
        <Turnstile resetSignal={error} />
        {error && <p className="text-red-600">{error}</p>}
        <button disabled={pending}
          className="btn-primary w-full py-3">
          {pending ? 'Entrando...' : 'Entrar'}
        </button>
        <p className="text-center text-sm text-slate-500">
          ¿No tienes cuenta?{' '}
          <Link href="/registro" className="font-semibold text-brand-600 underline">Regístrate aquí</Link>
        </p>
        <Link href="/recuperar" className="text-center text-sm text-slate-500 underline">¿Olvidaste tu contraseña?</Link>
      </form>
    </main>
  )
}