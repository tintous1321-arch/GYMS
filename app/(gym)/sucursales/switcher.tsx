'use client'

import { useActionState } from 'react'
import { cambiarSucursal } from './actions'

export default function Switcher({ branches, current }: { branches: { id: string; name: string }[]; current: string }) {
  const [msg, action, pending] = useActionState(cambiarSucursal, '')
  return (
    <form action={action} className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-4 py-2 text-sm md:px-8">
      <span className="text-slate-500">Sucursal:</span>
      <select key={current} name="branch" defaultValue={current} disabled={pending || branches.length < 2}
        className="input max-w-56" onChange={(e) => e.currentTarget.form?.requestSubmit()}>
        {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
      {msg && <span className="text-red-600">{msg}</span>}
    </form>
  )
}