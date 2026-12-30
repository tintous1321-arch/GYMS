'use client'

import { useActionState } from 'react'
import { retirarEfectivo } from './actions'
import { q } from '@/lib/format'

export default function WithdrawForm({ balance }: { balance: number | null }) {
  const [msg, action, pending] = useActionState(retirarEfectivo, '')
  return (
    <form action={action} className="card flex flex-col gap-3">
      <h2 className="font-semibold text-slate-900">Retirar dinero de caja</h2>
      {balance !== null && <p className="text-sm text-slate-600">En caja hay <strong>{q(balance)}</strong>.</p>}
      <input name="leave" inputMode="decimal" required placeholder="¿Cuánto dejas en la caja?" className="input" />
      <input name="note" placeholder="Comentario (opcional)" className="input" />
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
      <button disabled={pending} className="btn-primary self-start">Registrar retiro</button>
    </form>
  )
}