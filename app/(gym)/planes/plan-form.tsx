'use client'

import { useActionState } from 'react'
import { crearPlan } from './actions'

export default function PlanForm() {
  const [msg, action, pending] = useActionState(crearPlan, '')
  return (
    <form action={action} className="card grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
      <h2 className="font-semibold text-slate-900 sm:col-span-2">Nuevo plan</h2>
      <input name="name" required placeholder="Nombre (Mensual, Pase por día...)" className="input sm:col-span-2" />
      <input name="price" type="number" step="0.01" min="0" required placeholder="Precio (Q)" className="input" />
      <input name="duration_days" type="number" min="1" required placeholder="Duración en días" className="input" />
      <label className="flex items-center gap-2 text-sm text-slate-600 sm:col-span-2">
        <input type="checkbox" name="is_day_pass" className="accent-brand-600" /> Es pase por día (no requiere miembro)
      </label>
      {msg && <p className="text-sm text-slate-600 sm:col-span-2">{msg}</p>}
      <button disabled={pending} className="btn-primary sm:col-span-2">Crear plan</button>
    </form>
  )
}