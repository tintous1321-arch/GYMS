'use client'

import { useActionState } from 'react'
import { crearSolicitud } from './actions'
import { PLANS, money } from '@/lib/site'

export default function RequestForm() {
  const [msg, action, pending] = useActionState(crearSolicitud, '')
  const input = 'rounded border p-3'
  return (
    <form action={action} className="flex flex-col gap-3 rounded border p-5">
      <p className="font-semibold">Completa los datos de tu gimnasio</p>
      <input name="gym_name" required placeholder="Nombre del gimnasio" className={input} />
      <input name="phone" placeholder="Teléfono / WhatsApp" className={input} />
      <select name="plan" defaultValue={PLANS[0].id} className={input}>
        {PLANS.map((p) => <option key={p.id} value={p.id}>{p.name} · {money(p.price)}/mes</option>)}
      </select>
      <select name="months" defaultValue="1" className={input}>
        {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m} {m === 1 ? 'mes' : 'meses'}</option>)}
      </select>
      {msg && <p className="text-sm text-red-600">{msg}</p>}
      <button disabled={pending} className="rounded bg-orange-500 p-3 font-semibold text-white disabled:opacity-50">
        {pending ? 'Creando...' : 'Continuar al pago'}
      </button>
    </form>
  )
}