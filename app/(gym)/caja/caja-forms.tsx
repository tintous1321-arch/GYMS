'use client'

import { useActionState } from 'react'
import { abrirCaja, cerrarCaja, registrarGasto } from './actions'

const box = 'card flex flex-col gap-3'

export function AbrirForm() {
  const [msg, action, pending] = useActionState(abrirCaja, '')
  return (
    <form action={action} className={`${box} max-w-md`}>
      <h2 className="font-semibold text-slate-900">Abrir turno</h2>
      <input name="opening" type="number" step="0.01" min="0" defaultValue="0" placeholder="Efectivo inicial en caja" className="input" />
      {msg && <p className="text-sm text-red-600">{msg}</p>}
      <button disabled={pending} className="btn-primary">Abrir caja</button>
    </form>
  )
}

export function CerrarForm({ sessionId }: { sessionId: string }) {
  const [msg, action, pending] = useActionState(cerrarCaja.bind(null, sessionId), '')
  return (
    <form action={action} className={box}>
      <h2 className="font-semibold text-slate-900">Cerrar turno</h2>
      <p className="text-xs text-slate-500">Cuenta el efectivo y escribe el total. El sistema calcula la diferencia.</p>
      <input name="counted" type="number" step="0.01" min="0" required placeholder="Efectivo contado" className="input" />
      <input name="notes" placeholder="Notas (opcional)" className="input" />
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
      <button disabled={pending} className="btn-danger">Cerrar caja</button>
    </form>
  )
}

export function GastoForm() {
  const [msg, action, pending] = useActionState(registrarGasto, '')
  return (
    <form action={action} className={box}>
      <h2 className="font-semibold text-slate-900">Gasto desde caja</h2>
      <input name="category" required placeholder="Categoría (limpieza, agua...)" className="input" />
      <input name="description" required placeholder="Descripción" className="input" />
      <input name="amount" type="number" step="0.01" min="0.01" required placeholder="Monto" className="input" />
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
      <button disabled={pending} className="btn-ghost">Registrar gasto</button>
    </form>
  )
}