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
  const input = 'rounded border p-3'

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form action={action} className="flex w-full max-w-md flex-col gap-3">
        <h1 className="text-2xl font-bold">Crea tu cuenta</h1>
        <input name="gym_name" required placeholder="Nombre del gimnasio" className={input} />
        <input name="phone" placeholder="Teléfono / WhatsApp" className={input} />
        <input name="email" type="email" required placeholder="Correo" className={input} />
        <input name="password" type="password" required minLength={8} placeholder="Contraseña (mínimo 8)" className={input} />

        <label className="text-sm font-medium">Plan</label>
        <select name="plan" defaultValue={initialPlan} className={input}>
          {PLANS.map((p) => <option key={p.id} value={p.id}>{p.name} · {money(p.price)}/mes</option>)}
        </select>
        <label className="text-sm font-medium">Meses a pagar</label>
        <select name="months" defaultValue="1" className={input}>
          {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m} {m === 1 ? 'mes' : 'meses'}</option>)}
        </select>
        <Turnstile resetSignal={state} />
        {state.error && <p className="text-red-600">{state.error}</p>}
        {state.info && <p className="rounded bg-green-50 p-3 text-green-800">{state.info}</p>}
        <button disabled={pending} className="rounded bg-orange-500 p-3 font-semibold text-white disabled:opacity-50">
          {pending ? 'Creando...' : 'Continuar al pago'}
        </button>
        <p className="text-center text-sm text-gray-600">
          ¿Ya tienes cuenta? <Link href="/login" className="underline">Inicia sesión</Link>
        </p>
      </form>
    </main>
  )
}

export default function RegistroPage() {
  return <Suspense><Form /></Suspense>
}