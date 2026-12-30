'use client'

import { useActionState } from 'react'
import { crearPlan } from './actions'

export default function DayPlanForm() {
  const [msg, action, pending] = useActionState(crearPlan, '')
  return (
    <form action={action} className="flex flex-col gap-3 border-t border-slate-100 pt-4">
      <input type="hidden" name="kind" value="day" />
      <input name="name" required placeholder="Nombre (Pase por día)" className="input" />
      <input name="price" type="number" step="0.01" min="0" required placeholder="Precio por persona (Q)" className="input" />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="all_branches" /> Sirve en todas las sucursales</label>
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
      <button disabled={pending} className="btn-primary">Crear pago por día</button>
    </form>
  )
}