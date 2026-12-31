'use client'

import { useActionState, useState } from 'react'
import { guardarEmpleado, eliminarEmpleado } from './gestion'

export default function EditEmployee({ id, name, start, end }: { id: string; name: string; start: string; end: string }) {
  const [msg, action, pending] = useActionState(guardarEmpleado, '')
  const [mode, setMode] = useState<'' | 'edit' | 'delete'>('')
  const [error, setError] = useState('')

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setMode(mode === 'edit' ? '' : 'edit')}>
          {mode === 'edit' ? 'Cerrar' : 'Editar'}
        </button>
        <button type="button" className="btn-ghost px-3 py-1.5 text-red-600" onClick={() => setMode('delete')}>Eliminar</button>
      </div>
      {mode === 'edit' && (
        <form action={action} className="flex flex-col gap-2">
          <input type="hidden" name="id" value={id} />
          <input key={name} name="name" required defaultValue={name} placeholder="Nombre" className="input" />
          <div className="flex gap-2 text-sm text-slate-600">
            <label className="flex-1">Entra<input key={start} name="start" type="time" defaultValue={start} className="input" /></label>
            <label className="flex-1">Sale<input key={end} name="end" type="time" defaultValue={end} className="input" /></label>
          </div>
          {msg && <p className="text-sm text-slate-600">{msg}</p>}
          <button disabled={pending} className="btn-primary">{pending ? 'Guardando...' : 'Guardar'}</button>
        </form>
      )}
      {mode === 'delete' && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
                    <p className="w-full rounded-lg bg-red-50 px-3 py-2 text-red-700">
            ¿Seguro que quieres eliminar a <strong>{name}</strong>? No se puede deshacer: ya no podrá entrar.
            Su historial se conserva. Si solo quieres quitarle el acceso un tiempo, usa <strong>Desactivar</strong>.
          </p>
          <button type="button" className="btn-ghost px-3 py-1.5 text-red-600"
            onClick={async () => setError(await eliminarEmpleado(id))}>Sí, eliminar</button>
          <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setMode('')}>Cancelar</button>
          {error && <span className="text-red-600">{error}</span>}
        </div>
      )}
    </div>
  )
}