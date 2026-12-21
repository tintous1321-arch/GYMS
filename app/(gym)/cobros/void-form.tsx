'use client'

import { useActionState } from 'react'
import { anularPago } from './actions'

export default function VoidForm({ paymentId, memberId }: { paymentId: string; memberId: string }) {
  const [msg, action, pending] = useActionState(anularPago.bind(null, paymentId, memberId), '')
  return (
    <form action={action} className="flex items-center gap-1.5">
      <input name="reason" placeholder="Motivo" className="w-28 rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 outline-none focus:border-brand-500" />
      <button disabled={pending} className="text-xs text-red-600 underline disabled:opacity-50">Anular</button>
      {msg && <span className="text-xs text-slate-500">{msg}</span>}
    </form>
  )
}