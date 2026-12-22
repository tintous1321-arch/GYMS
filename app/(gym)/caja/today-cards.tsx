import type { TodaySummary } from '@/lib/caja/today'
import { q } from '@/lib/format'

export default function TodayCards({ today }: { today: TodaySummary }) {
  const cards = [
    { label: 'Clientes por día hoy', value: String(today.dayClients) },
    { label: 'Cobrado hoy (todo)', value: q(today.total) },
    { label: 'En efectivo', value: q(today.cash) },
    { label: 'Transferencia', value: q(today.transfer) },
    { label: 'Tarjeta', value: q(today.card) },
  ]
  return (
    <div className="flex flex-col gap-2">
      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="card">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{c.value}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        Transferencia y tarjeta son solo un registro de cómo pagaron.
        {today.expenses > 0 ? ` Compras de hoy pagadas con caja: ${q(today.expenses)}.` : ''}
      </p>
    </div>
  )
}