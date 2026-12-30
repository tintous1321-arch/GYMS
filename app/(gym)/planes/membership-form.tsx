'use client'

import { useActionState } from 'react'
import { crearPlan } from './actions'

export default function MembershipForm() {
  const [msg, action, pending] = useActionState(crearPlan, '')
  return (
    <form action={action} className="flex flex-col gap-3 border-t border-slate-100 pt-4">
      <input type="hidden" name="kind" value="membership" />
      <input name="name" required placeholder="Nombre (Mensual, Trimestral...)" className="input" />
      <input name="price" type="number" step="0.01" min="0" required placeholder="Precio (Q)" className="input" />
      <input name="duration_days" type="number" min="5" required placeholder="Duración en días (mínimo 5)" className="input" />
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" name="premium" />
        Premium: todas las sucursales (si no, solo esta)
      </label>
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
      <button disabled={pending} className="btn-primary">Crear membresía</button>
    </form>
  )
}