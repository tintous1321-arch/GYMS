import { setPlanActivo } from './actions'
import { q } from '@/lib/format'

export type Plan = { id: string; name: string; price: number; duration_days: number; is_day_pass: boolean; active: boolean }

export default function PlanList({ plans, canEdit }: { plans: Plan[]; canEdit: boolean }) {
  if (plans.length === 0) return <p className="text-sm text-slate-500">Todavía no hay ninguno.</p>
  return (
    <ul className="flex flex-col divide-y divide-slate-100">
      {plans.map((p) => (
        <li key={p.id} className={`flex items-center gap-3 py-3 ${p.active ? '' : 'opacity-50'}`}>
          <div className="min-w-0 flex-1">
            <p className="font-medium text-slate-900">{p.name}</p>
            <p className="text-xs text-slate-500">{p.is_day_pass ? 'Por día' : `${p.duration_days} días`}</p>
          </div>
          <p className="font-bold text-brand-600">{q(Number(p.price))}</p>
          {canEdit && (
            <form action={setPlanActivo.bind(null, p.id, !p.active)}>
              <button className="btn-ghost px-3 py-1.5">{p.active ? 'Desactivar' : 'Activar'}</button>
            </form>
          )}
        </li>
      ))}
    </ul>
  )
}