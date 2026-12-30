'use client'

import { useActionState, useState } from 'react'
import { setPlanActivo, editarPlan, eliminarPlan } from './actions'
import { q } from '@/lib/format'

export type Plan = { id: string; name: string; price: number; duration_days: number; is_day_pass: boolean; active: boolean; all_branches: boolean; branch_id: string | null }

function PlanRow({ p, canEdit }: { p: Plan; canEdit: boolean }) {
  const [mode, setMode] = useState<'' | 'edit' | 'delete'>('')
  const [error, setError] = useState('')
  const [msg, action, pending] = useActionState(editarPlan, '')

  return (
    <li className="flex flex-col gap-2 py-3">
      <div className={`flex items-center gap-3 ${p.active ? '' : 'opacity-50'}`}>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-slate-900">{p.name}</p>
          <p className="text-xs text-slate-500">{p.is_day_pass ? 'Por día' : `${p.duration_days} días`}
            {p.all_branches ? ' · Premium: todas las sucursales' : p.branch_id ? '' : ' · Sin sucursal asignada: edita y guarda'}
          </p>
        </div>
        <p className="font-bold text-brand-600">{q(Number(p.price))}</p>
      </div>

      {canEdit && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setMode(mode === 'edit' ? '' : 'edit')}>
            {mode === 'edit' ? 'Cerrar' : 'Editar'}
          </button>
          <form action={setPlanActivo.bind(null, p.id, !p.active)}>
            <button className="btn-ghost px-3 py-1.5">{p.active ? 'Desactivar' : 'Activar'}</button>
          </form>
          <button type="button" className="btn-ghost px-3 py-1.5 text-red-600" onClick={() => setMode('delete')}>
            Eliminar
          </button>
        </div>
      )}

      {canEdit && mode === 'edit' && (
        <form action={action} className="flex flex-col gap-2">
          <input type="hidden" name="id" value={p.id} />
          <input type="hidden" name="kind" value={p.is_day_pass ? 'day' : 'membership'} />
          <input key={p.name} name="name" required defaultValue={p.name} className="input" />
          <input key={`p${p.price}`} name="price" type="number" step="0.01" min="0" required defaultValue={p.price} className="input" />
          {!p.is_day_pass && (
            <input key={`d${p.duration_days}`} name="duration_days" type="number" min="5" required defaultValue={p.duration_days} className="input" />
          )}
          {!p.is_day_pass && (
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input key={`a${p.all_branches}`} type="checkbox" name="premium" defaultChecked={p.all_branches} />
              Premium: todas las sucursales (si no, solo esta)
            </label>
          )}
          {msg && <p className="text-sm text-slate-600">{msg}</p>}
          <button disabled={pending} className="btn-primary">{pending ? 'Guardando...' : 'Guardar cambios'}</button>
        </form>
      )}

      {canEdit && mode === 'delete' && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-700">¿Eliminar «{p.name}»?</span>
          <button type="button" className="btn-ghost px-3 py-1.5 text-red-600"
            onClick={async () => setError(await eliminarPlan(p.id))}>
            Sí, eliminar
          </button>
          <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setMode('')}>Cancelar</button>
          {error && <span className="text-red-600">{error}</span>}
        </div>
      )}
    </li>
  )
}

export default function PlanList({ plans, canEdit }: { plans: Plan[]; canEdit: boolean }) {
  if (plans.length === 0) return <p className="text-sm text-slate-500">Todavía no hay ninguno.</p>
  return (
    <ul className="flex flex-col divide-y divide-slate-100">
      {plans.map((p) => <PlanRow key={p.id} p={p} canEdit={canEdit} />)}
    </ul>
  )
}