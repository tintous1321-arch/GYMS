'use client'

import { useActionState } from 'react'
import { cambiarSucursal, guardarSucursal } from './actions'

export function BranchForm({ branch }: { branch?: { id: string; name: string; address: string | null } }) {
  const [msg, action, pending] = useActionState(guardarSucursal, '')
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={branch?.id ?? ''} />
      <input name="name" required defaultValue={branch?.name} placeholder="Nombre de la sucursal" className="input" />
      <input name="address" defaultValue={branch?.address ?? ''} placeholder="Dirección (recomendada)" className="input" />
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
      <button disabled={pending} className="btn-primary">{branch ? 'Guardar cambios' : 'Crear sucursal'}</button>
    </form>
  )
}

export function EnterButton({ id }: { id: string }) {
  const [msg, action, pending] = useActionState(cambiarSucursal, '')
  return (
    <form action={action}>
      <input type="hidden" name="branch" value={id} />
      <input type="hidden" name="go" value="1" />
      <button disabled={pending} className="btn-primary">Entrar</button>
      {msg && <p className="text-sm text-red-600">{msg}</p>}
    </form>
  )
}