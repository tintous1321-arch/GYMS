import VoidForm from '../cobros/void-form'
import type { Movement } from '@/lib/caja/today'
import { fmtTime, q } from '@/lib/format'

const METHOD: Record<string, string> = { cash: 'Efectivo', transfer: 'Transferencia', card: 'Tarjeta', other: 'Otro' }

export default function Movements({ list, canVoid }: { list: Movement[]; canVoid: boolean }) {
  return (
    <section className="card">
      <h2 className="mb-3 font-semibold text-slate-900">Cobros de hoy</h2>
      <ul className="flex flex-col divide-y divide-slate-100 text-sm">
        {list.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
            <span className="w-12 text-xs tabular-nums text-slate-500">{fmtTime(p.time)}</span>
            <span className={`flex-1 ${p.voided ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
              {p.concept}{p.member ? ` · ${p.member}` : ''}
            </span>
            <span className="badge-muted">{METHOD[p.method] ?? p.method}</span>
            <span className="w-24 text-right tabular-nums text-slate-800">{q(p.amount)}</span>
            {canVoid && p.canVoid && <VoidForm paymentId={p.id} memberId="" />}
          </li>
        ))}
        {list.length === 0 && <li className="py-6 text-center text-slate-500">Hoy no hay cobros todavía.</li>}
      </ul>
    </section>
  )
}