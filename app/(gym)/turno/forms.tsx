'use client'

import { useActionState, useState } from 'react'
import { recibirTurno, entregarTurno } from './actions'
import { q } from '@/lib/format'

export function ReceiveForm({ expected, holder }: { expected: number | null; holder: string | null }) {
  const [error, action, pending] = useActionState(recibirTurno, '')
  const [mismatch, setMismatch] = useState(expected === null)

  return (
    <form action={action} className="card mb-6 flex flex-col gap-3">
      <h2 className="font-semibold text-slate-900">Recibe tu turno</h2>
      {holder && <p className="text-sm text-amber-700">{holder} no entregó su turno.</p>}
      {expected === null ? (
        <p className="text-sm text-slate-600">Es el primer turno: cuenta el efectivo y anótalo.</p>
      ) : (
        <p className="text-sm text-slate-600">
          En la caja debe haber <strong>{q(expected)}</strong>. Cuéntalo: al confirmar, ese dinero queda bajo tu responsabilidad.
        </p>
      )}
      {mismatch && (
        <>
          <input type="hidden" name="mismatch" value="1" />
          <input name="found" inputMode="decimal" required placeholder="Efectivo que encontraste" className="input" />
          <input name="note" placeholder="Comentario (opcional)" className="input" />
        </>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button disabled={pending} className="btn-primary">
          {expected === null ? 'Recibir turno' : mismatch ? 'Reportar y recibir' : 'Sí cuadra'}
        </button>
        {expected !== null && (
          <button type="button" className="btn-ghost" onClick={() => setMismatch(!mismatch)}>
            {mismatch ? 'Cancelar' : 'No cuadra'}
          </button>
        )}
      </div>
    </form>
  )
}

export function HandOver() {
  const [confirm, setConfirm] = useState(false)
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-slate-600">
      <span>{confirm ? 'Se cerrará tu sesión. ¿Entregar turno?' : 'Tu turno está en curso.'}</span>
      {confirm ? (
        <>
          <form action={entregarTurno}><button className="btn-primary px-3 py-1.5">Sí, entregar</button></form>
          <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setConfirm(false)}>Cancelar</button>
        </>
      ) : (
        <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setConfirm(true)}>Entregar turno</button>
      )}
    </div>
  )
}