'use client'

import { useActionState, useState } from 'react'
import { guardarProducto, moverStock, eliminarProducto } from './actions'
import { q } from '@/lib/format'

export type Product = { id: string; name: string; price: number; min_stock: number; active: boolean; stock: number }

export function ProductForm({ product }: { product?: Product }) {
  const [msg, action, pending] = useActionState(guardarProducto, '')
  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={product?.id ?? ''} />
      <input name="name" required defaultValue={product?.name} placeholder="Nombre del producto" className="input" />
      <input name="price" inputMode="decimal" required defaultValue={product?.price} placeholder="Precio de venta" className="input" />
      {!product && <input name="stock" type="number" min="0" placeholder="Cantidad que tienes ahora" className="input" />}
      <input name="min_stock" type="number" min="0" defaultValue={product?.min_stock} placeholder="Alerta: avisarme cuando queden..." className="input" />
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
      <button disabled={pending} className="btn-primary">{product ? 'Guardar cambios' : 'Agregar producto'}</button>
    </form>
  )
}

export function ProductRow({ p, isOwner }: { p: Product; isOwner: boolean }) {
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [edit, setEdit] = useState(false)
  const [error, setError] = useState('')
  const [msg, action, pending] = useActionState(moverStock, '')
  return (
    <li className="flex flex-col gap-3 py-3">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-slate-900">{p.name}</p>
          <p className={`text-xs ${p.stock <= p.min_stock ? 'font-semibold text-red-600' : 'text-slate-500'}`}>
            {q(Number(p.price))} · {p.stock} en existencia{p.stock <= p.min_stock ? ' · por agotarse' : ''}
          </p>
        </div>
        <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setOpen(!open)}>{open ? 'Cerrar' : 'Administrar'}</button>
      </div>
      {open && (
        <>
          <form action={action} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="id" value={p.id} />
            <select name="direction" className="input max-w-32">
              <option value="out">Sale</option>
              <option value="in">Entra</option>
            </select>
            <input name="qty" type="number" min="1" required placeholder="Cantidad" className="input max-w-28" />
            <input name="note" placeholder="Motivo" className="input max-w-52" />
            <button disabled={pending} className="btn-ghost px-3 py-1.5">Guardar movimiento</button>
            {msg && <span className="text-sm text-slate-600">{msg}</span>}
          </form>
          {isOwner && (
            <button type="button" className="self-start text-sm underline" onClick={() => setEdit(!edit)}>
              {edit ? 'Cerrar edición' : 'Editar nombre, precio o aviso'}
            </button>
          )}
          {isOwner && edit && <ProductForm product={p} />}
          {!isOwner ? null : confirm ? (
            <div className="flex items-center gap-2 text-sm">
              <span>¿Eliminar {p.name}?</span>
              <button type="button" className="btn-ghost px-3 py-1.5 text-red-600" onClick={async () => setError(await eliminarProducto(p.id))}>Sí, eliminar</button>
              <button type="button" className="btn-ghost px-3 py-1.5" onClick={() => setConfirm(false)}>Cancelar</button>
              {error && <span className="text-red-600">{error}</span>}
            </div>
          ) : (
            <button type="button" className="self-start text-sm text-red-600 underline" onClick={() => setConfirm(true)}>Eliminar producto</button>
          )}
        </>
      )}
    </li>
  )
}