'use client'

import { useActionState, useMemo, useState } from 'react'
import { cobrar, type CobroState } from './actions'
import { q } from '@/lib/format'

export type PlanOption = { id: string; name: string; price: number; duration_days: number }

export default function CobroForm({
  memberId, plans, isOwner, title,
}: { memberId: string | null; plans: PlanOption[]; isOwner: boolean; title: string }) {
  const [res, action, pending] = useActionState<CobroState, FormData>(cobrar.bind(null, memberId), {})
  // id nuevo solo cuando llega un resultado; el mismo mientras el cobro está en curso
  // (así un doble clic no cobra dos veces: la base devuelve el cobro ya hecho)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const requestId = useMemo(() => crypto.randomUUID(), [res.at])
  const [method, setMethod] = useState('cash')

  if (plans.length === 0)
    return <p className="card text-sm text-slate-500">No hay planes activos. El dueño debe crearlos en Planes.</p>

  return (
    <form action={action} className="card flex flex-col gap-3">
      <h2 className="font-semibold text-slate-900">{title}</h2>
      <input type="hidden" name="requestId" value={requestId} />
      <select name="plan" required className="input">
        {plans.map((p) => (
          <option key={p.id} value={p.id}>{p.name} · {q(p.price)} · {p.duration_days} día(s)</option>
        ))}
      </select>
      <select name="method" value={method} onChange={(e) => setMethod(e.target.value)} className="input">
        <option value="cash">Efectivo</option>
        <option value="transfer">Transferencia (solo registro)</option>
        <option value="card">Tarjeta (tu propio terminal)</option>
        <option value="other">Otro</option>
      </select>
      {(method === 'transfer' || method === 'card') && (
        <>
          <input name="reference" required placeholder="Número de boleta o autorización" className="input" />
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Solo se guarda como registro: la plataforma no cobra ni verifica este pago.
            Confirma que la boleta sea real antes de registrar.
          </p>
        </>
      )}
      {isOwner && (
        <input name="amount" type="text" inputMode="decimal" autoComplete="off"
          placeholder="Monto distinto al precio (descuento, opcional)" className="input" />
      )}
      {res.error && <p className="text-sm text-red-600">{res.error}</p>}
      {res.ok && <p className="text-sm text-emerald-600">{res.ok}</p>}
      <button disabled={pending} className="btn-success">{pending ? 'Cobrando...' : 'Cobrar'}</button>
    </form>
  )
}