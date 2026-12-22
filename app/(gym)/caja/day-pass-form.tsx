'use client'

import { useActionState, useMemo, useState } from 'react'
import Link from 'next/link'
import { cobrarPorDia, type DayPassState } from './day-pass-actions'
import { q } from '@/lib/format'

export type DayPlan = { id: string; name: string; price: number }

export default function DayPassForm({ plans, isOwner }: { plans: DayPlan[]; isOwner: boolean }) {
  const [res, action, pending] = useActionState<DayPassState, FormData>(cobrarPorDia, {})
  const [planId, setPlanId] = useState(plans[0]?.id ?? '')
  const [method, setMethod] = useState('cash')
  const [many, setMany] = useState('')
  // identificadores nuevos tras cada respuesta: un doble clic no cobra dos veces
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const batch = useMemo(() => Array.from({ length: 50 }, () => crypto.randomUUID()).join(','), [res.at])

  const plan = plans.find((p) => p.id === planId) ?? plans[0]
  const count = Number(many) || 0

  if (!plan) {
    return (
      <section className="card flex flex-col gap-3">
        <h2 className="font-semibold text-slate-900">Cobro por día</h2>
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Primero crea un plan de pago diario.
          {isOwner ? '' : ' Pídele al dueño que lo cree.'}
        </p>
        {isOwner && <Link href="/planes" className="btn-ghost">Ir a Planes</Link>}
        <button disabled className="btn-success opacity-50">+1 cliente</button>
      </section>
    )
  }

  return (
    <form action={action} className="card flex flex-col gap-3">
      <h2 className="font-semibold text-slate-900">Cobro por día</h2>
      <p className="text-xs text-slate-500">Para quien entra solo hoy. No se piden sus datos.</p>
      <input type="hidden" name="batch" value={batch} />

      <select name="plan" value={plan.id} onChange={(e) => setPlanId(e.target.value)} className="input">
        {plans.map((p) => <option key={p.id} value={p.id}>{p.name} · {q(p.price)}</option>)}
      </select>
      <select name="method" value={method} onChange={(e) => setMethod(e.target.value)} className="input">
        <option value="cash">Efectivo</option>
        <option value="transfer">Transferencia (solo registro)</option>
        <option value="card">Tarjeta (tu propio terminal)</option>
      </select>
      {method !== 'cash' && (
        <>
          <input name="reference" required placeholder="Número de boleta o autorización" className="input" />
          <p className="text-xs text-slate-500">La plataforma no cobra ni verifica este pago.</p>
        </>
      )}

      <button name="quantity" value="1" disabled={pending} className="btn-success py-4 text-lg">
        +1 cliente · {q(plan.price)}
      </button>

      <p className="text-xs font-medium text-slate-500">¿Vienen varios? Escribe cuántos</p>
      <div className="flex gap-2">
        <input value={many} onChange={(e) => setMany(e.target.value.replace(/\D/g, ''))}
          inputMode="numeric" placeholder="Ej. 5" className="input" />
        <button name="quantity" value={count} disabled={pending || count < 2 || count > 50} className="btn-primary shrink-0">
          Cobrar {count >= 2 ? q(count * plan.price) : 'varios'}
        </button>
      </div>

      {res.error && <p className="text-sm text-red-600">{res.error}</p>}
      {res.ok && <p className="text-sm text-emerald-600">{res.ok}</p>}
    </form>
  )
}