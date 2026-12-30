'use client'

import { useActionState } from 'react'
import { pedirCambioNombre } from '../../alertas/actions'

export default function NameRequest({ memberId }: { memberId: string }) {
  const [msg, action, pending] = useActionState(pedirCambioNombre.bind(null, memberId), '')
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-slate-500">Pedir al dueño un cambio de nombre (miembro que ya pagó)</summary>
      <form action={action} className="mt-2 flex flex-col gap-2">
        <input name="name" required placeholder="Nombre correcto" className="input" />
        <input name="reason" required minLength={5} placeholder="Motivo" className="input" />
        {msg && <p className="text-slate-600">{msg}</p>}
        <button disabled={pending} className="btn-ghost self-start">Enviar solicitud</button>
      </form>
    </details>
  )
}