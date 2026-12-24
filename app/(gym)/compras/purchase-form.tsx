'use client'

import { useState, useTransition } from 'react'
import { registrarCompra } from './actions'
import { q } from '@/lib/format'

type P = { id: string; name: string; price: number }
type Line = { product_id: string; quantity: string; cost: string; price: string }

const empty: Line = { product_id: '', quantity: '', cost: '', price: '' }

export default function PurchaseForm({ products, isOwner }: { products: P[]; isOwner: boolean }) {
  const [lines, setLines] = useState<Line[]>([empty])
  const [supplier, setSupplier] = useState('')
  const [fromCash, setFromCash] = useState(false)
  const [msg, setMsg] = useState('')
  const [pending, start] = useTransition()

  const set = (i: number, patch: Partial<Line>) => setLines(lines.map((l, j) => (j === i ? { ...l, ...patch } : l)))
  const total = lines.reduce((s, l) => s + (Number(l.quantity) || 0) * (Number(l.cost) || 0), 0)

  const save = () => start(async () => {
    if (lines.some((l) => !l.product_id || !l.quantity || l.cost === '' || l.price === '')) {
      setMsg('Completa todas las filas')
      return
    }
    const error = await registrarCompra(
      lines.map((l) => ({ product_id: l.product_id, quantity: Number(l.quantity), cost: Number(l.cost), price: Number(l.price) })),
      supplier, fromCash,
    )
    setMsg(error || 'Compra registrada')
    if (!error) setLines([empty])
  })

  return (
    <section className="card flex flex-col gap-3">
      <h2 className="font-semibold text-slate-900">Registrar compra</h2>
      <input value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="Proveedor (opcional)" className="input" />
      {lines.map((l, i) => (
        <div key={i} className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
          <select className="input" value={l.product_id}
            onChange={(e) => set(i, { product_id: e.target.value, price: String(products.find((p) => p.id === e.target.value)?.price ?? '') })}>
            <option value="">Producto</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input type="number" min="1" placeholder="Cantidad" className="input" value={l.quantity} onChange={(e) => set(i, { quantity: e.target.value })} />
          <input type="number" min="0" step="0.01" placeholder="Costo c/u" className="input" value={l.cost} onChange={(e) => set(i, { cost: e.target.value })} />
          <input type="number" min="0" step="0.01" placeholder="Precio venta" className="input" disabled={!isOwner} value={l.price} onChange={(e) => set(i, { price: e.target.value })} />
          <button type="button" className="btn-ghost px-3" disabled={lines.length === 1} onClick={() => setLines(lines.filter((_, j) => j !== i))}>✕</button>
        </div>
      ))}
      <button type="button" className="btn-ghost self-start" onClick={() => setLines([...lines, empty])}>+ Otro producto</button>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={fromCash} onChange={(e) => setFromCash(e.target.checked)} />
        Se pagó con dinero de la caja
      </label>
      <p className="font-semibold text-slate-900">Total: {q(total)}</p>
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
      <button type="button" disabled={pending} className="btn-primary" onClick={save}>{pending ? 'Guardando...' : 'Guardar compra'}</button>
    </section>
  )
}