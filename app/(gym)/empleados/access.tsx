'use client'

import { useActionState } from 'react'
import { guardarAcceso } from '../sucursales/actions'

export default function Access({ id, role, branches, selected }: {
  id: string; role: string; branches: { id: string; name: string }[]; selected: string[]
}) {
  const [msg, action, pending] = useActionState(guardarAcceso, '')
  return (
    <form action={action} key={`${role}-${selected.join()}`} className="flex flex-col gap-2 text-sm">
      <input type="hidden" name="id" value={id} />
      <div className="flex flex-wrap gap-3">
        {branches.map((b) => (
          <label key={b.id} className="flex items-center gap-1.5">
            <input type="checkbox" name="branches" value={b.id} defaultChecked={selected.includes(b.id)} />
            {b.name}
          </label>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select name="role" defaultValue={role} className="input max-w-44">
          <option value="staff">Cajero</option>
          <option value="manager">Encargado (una sucursal)</option>
        </select>
        <button disabled={pending} className="btn-ghost px-3 py-1.5">Guardar acceso</button>
        {msg && <span className="text-slate-600">{msg}</span>}
      </div>
    </form>
  )
}