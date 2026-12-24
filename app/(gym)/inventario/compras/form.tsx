'use client'

import { useState, useTransition } from 'react'
import { registrarCompra } from './actions'
import { parseMoney, q } from '@/lib/format'

type Product = { id: string; name: string; price: number }
type Row = { product_id: string; quantity: string; cost: string; price: string }

const empty: Row = { product_id: '', quantity: '', cost: '', price: '' }

export default function PurchaseForm({ products }: { products: Product[] }) {
  const [rows, setRows] = useState<Row[]>([empty])
  const [supplier, setSupplier] = useState('')
  const [note, setNote] = useState('')
  const [fromCash, setFromCash] = useState(false)
  const [msg, setMsg] = useState('')
  const [pending, start] = useTransition()

  const total = rows.reduce((s, r) => s + (Number(r.quantity) || 0) * (parseMoney(r.cost) || 0), 0)

  function change(i: number, data: Partial<Row>) {
    setMsg('')
    setRows((all) => all.map((r, n) => (n === i ? { ...r, ...data } : r)))
  }

  function save() {
    const items = rows.map((r) => ({
      product_id: r.product_id, quantity: Number(r.quantity), cost: parseMoney(r.cost), price: parseMoney(r.price),
    }))
    if (items.some((i) => !i.product_id || !Number.isInteger(i.quantity) || i.quantity <= 0 || !(i.cost >= 0) || !(i.price >= 0))) {
      return setMsg('Completa producto, cantidad, costo y precio en cada línea')
    }
    start(async () => {
      const error = await registrarCompra(items, supplier, note, fromCash)
      if (error) return setMsg(error)
      setRows([empty])
      setSupplier('')
      setNote('')
      setFromCash(false)
      setMsg('Compra registrada')
    })
  }

  return (
    <section className="card flex flex-col gap-3">
      <h2 className="font-semibold text-slate-900">Nueva compra</h2>
      <input value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="Proveedor (opcional)" className="input" />
      <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Nota (opcional)" className="input" />

      {rows.map((r, i) => (
        <div key={i} className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3">
          <select value={r.product_id} className="input"
            onChange={(e) => change(i, { product_id: e.target.value, price: String(products.find((p) => p.id === e.target.value)?.price ?? '') })}>
            <option value="">Elige un producto</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <div className="grid grid-cols-3 gap-2 text-xs text-slate-500">
            <label>Cantidad<input type="number" min="1" value={r.quantity} onChange={(e) => change(i, { quantity: e.target.value })} className="input" /></label>
            <label>Costo c/u<input inputMode="decimal" value={r.cost} onChange={(e) => change(i, { cost: e.target.value })} className="input" /></label>
            <label>Precio venta<input inputMode="decimal" value={r.price} onChange={(e) => change(i, { price: e.target.value })} className="input" /></label>
          </div>
          {rows.length > 1 && (
            <button type="button" className="self-start text-sm text-red-600 underline" onClick={() => setRows(rows.filter((_, n) => n !== i))}>Quitar</button>
          )}
        </div>
      ))}

      <button type="button" className="btn-ghost" onClick={() => setRows([...rows, empty])}>+ Agregar otro producto</button>
      <label className="flex gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={fromCash} onChange={(e) => setFromCash(e.target.checked)} />
        Pagué con efectivo de la caja
      </label>
      <p className="font-semibold text-slate-900">Total de la compra: {q(total)}</p>
      {msg && <p className="text-sm text-slate-700">{msg}</p>}
      <button type="button" className="btn-primary" disabled={pending} onClick={save}>
        {pending ? 'Guardando...' : 'Registrar compra'}
      </button>
    </section>
  )
}