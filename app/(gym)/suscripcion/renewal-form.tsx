'use client'

import { useActionState } from 'react'
import { solicitarRenovacion } from './actions'
import { PLANS, money } from '@/lib/site'

export default function RenewalForm({ plan, months }: { plan: string; months: number }) {
  const [msg, action, pending] = useActionState(solicitarRenovacion, '')
  return (
    <form action={action} className="card flex flex-col gap-3">
      <h2 className="font-semibold text-slate-900">Elige tu renovación</h2>
      <select key={plan} name="plan" defaultValue={plan} className="input">
        {PLANS.map((p) => <option key={p.id} value={p.id}>{p.name} · {money(p.price)}/mes</option>)}
      </select>
      <select key={months} name="months" defaultValue={months} className="input">
        {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m} {m === 1 ? 'mes' : 'meses'}</option>)}
      </select>
      <p className="text-xs text-slate-500">Si cambias de plan, el cambio aplica al aprobarse el pago.</p>
      {msg && <p className="text-sm text-red-600">{msg}</p>}
      <button disabled={pending} className="btn-primary">{pending ? 'Guardando...' : 'Continuar al pago'}</button>
    </form>
  )
}