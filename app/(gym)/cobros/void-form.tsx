'use client'

import { useActionState } from 'react'
import { anularPago } from './actions'

export default function VoidForm({ paymentId, memberId }: { paymentId: string; memberId: string }) {
  const [msg, action, pending] = useActionState(anularPago.bind(null, paymentId, memberId), '')
  return (
    <form action={action} className="flex items-center gap-1.5">
      <input name="reason" placeholder="Motivo" className="w-28 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-zinc-100 outline-none focus:border-orange-500" />
      <button disabled={pending} className="text-xs text-red-400 underline disabled:opacity-50">Anular</button>
      {msg && <span className="text-xs text-zinc-400">{msg}</span>}
    </form>
  )
}