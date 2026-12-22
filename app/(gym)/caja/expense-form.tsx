'use client'

import { useActionState } from 'react'
import { registrarGasto } from './actions'

export default function ExpenseForm() {
  const [msg, action, pending] = useActionState(registrarGasto, '')
  return (
    <form action={action} className="card flex flex-col gap-3">
      <h2 className="font-semibold text-slate-900">Compras pagadas con dinero de caja</h2>
      <p className="text-xs text-slate-500">Agua, limpieza, etc. Aquí no van los sueldos de empleados.</p>
      <input name="category" required placeholder="Qué tipo de compra (limpieza, agua...)" className="input" />
      <input name="description" required placeholder="Detalle" className="input" />
      <input name="amount" type="text" inputMode="decimal" autoComplete="off" required placeholder="Cuánto costó" className="input" />
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
      <button disabled={pending} className="btn-ghost">Registrar compra</button>
    </form>
  )
}