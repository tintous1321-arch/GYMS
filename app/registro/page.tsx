'use client'

import { Suspense, useActionState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { registro, type RegistroState } from './actions'
import { PLANS, money } from '@/lib/site'
import Turnstile from '@/components/turnstile'
function Form() {
  const params = useSearchParams()
  const initialPlan = PLANS.some((p) => p.id === params.get('plan')) ? params.get('plan')! : PLANS[0].id
  const [state, action, pending] = useActionState<RegistroState, FormData>(registro, {})
  const input = 'input'

  return (
    <main className="auth-page">
      <form action={action} className="auth-card max-w-md">
        <h1 className="page-title">Crea tu cuenta</h1>
        <input name="gym_name" required placeholder="Nombre del gimnasio" className={input} />
        <input name="phone" placeholder="Teléfono / WhatsApp" className={input} />
        <input name="email" type="email" required placeholder="Correo" className={input} />
        <input name="password" type="password" required minLength={8} placeholder="Contraseña (mínimo 8)" className={input} />

        <label className="text-sm font-medium text-slate-700">Plan</label>
        <select name="plan" defaultValue={initialPlan} className={input}>
          {PLANS.map((p) => <option key={p.id} value={p.id}>{p.name} · {money(p.price)}/mes</option>)}
        </select>
        <label className="text-sm font-medium text-slate-700">Meses a pagar</label>
        <select name="months" defaultValue="1" className={input}>
          {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m} {m === 1 ? 'mes' : 'meses'}</option>)}
        </select>
        <Turnstile resetSignal={state} />
        {state.error && <p className="text-red-600">{state.error}</p>}
        {state.info && <p className="rounded-lg bg-emerald-50 p-3 text-emerald-800">{state.info}</p>}
        <button disabled={pending} className="btn-primary w-full py-3">
          {pending ? 'Creando...' : 'Continuar al pago'}
        </button>
        <p className="text-center text-sm text-slate-600">
          ¿Ya tienes cuenta? <Link href="/login" className="underline">Inicia sesión</Link>
        </p>
      </form>
    </main>
  )
}

export default function RegistroPage() {
  return <Suspense><Form /></Suspense>
}