'use client'

import { useRef, useState, useTransition } from 'react'
import { vender } from './actions'
import { q } from '@/lib/format'

type Item = { id: string; name: string; price: number; stock: number }

export default function Sell({ products }: { products: Item[] }) {
  const [cart, setCart] = useState<Record<string, number>>({})
  const [method, setMethod] = useState('cash')
  const [reference, setReference] = useState('')
  const [msg, setMsg] = useState('')
  const [search, setSearch] = useState('')
  const [pending, start] = useTransition()
  const requestId = useRef('')

  const total = products.reduce((s, p) => s + p.price * (cart[p.id] ?? 0), 0)

  // sin acentos ni mayúsculas; primero los que empiezan con lo escrito
  const plain = (t: string) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const term = plain(search.trim())
  const shown = products
    .filter((p) => plain(p.name).includes(term))
    .sort((a, b) => Number(plain(b.name).startsWith(term)) - Number(plain(a.name).startsWith(term)))

  function change(id: string, n: number) {
    requestId.current = ''
    setMsg('')
    setCart((c) => ({ ...c, [id]: n }))
  }

  function charge() {
    requestId.current ||= crypto.randomUUID() // evita cobrar dos veces
    const items = Object.entries(cart).filter(([, n]) => n > 0).map(([product_id, quantity]) => ({ product_id, quantity }))
    start(async () => {
      const error = await vender(items, method, reference, requestId.current)
      if (error) return setMsg(error)
      requestId.current = ''
      setCart({})
      setReference('')
      setMsg('Venta registrada')
    })
  }

  return (
    <section className="card flex flex-col gap-3">
      <h2 className="font-semibold text-slate-900">Vender productos</h2>
      <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Buscar producto" className="input" />
      <ul className="flex flex-col divide-y divide-slate-100">
        {shown.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-slate-900">{p.name}</p>
              <p className="text-xs text-slate-500">{q(p.price)} · quedan {p.stock}</p>
            </div>
            <button type="button" className="btn-ghost px-3 py-1" disabled={!cart[p.id]} onClick={() => change(p.id, cart[p.id] - 1)}>−</button>
            <span className="w-6 text-center">{cart[p.id] ?? 0}</span>
            <button type="button" className="btn-ghost px-3 py-1" disabled={(cart[p.id] ?? 0) >= p.stock} onClick={() => change(p.id, (cart[p.id] ?? 0) + 1)}>+</button>
          </li>
        ))}
        {shown.length === 0 && <li className="py-3 text-sm text-slate-500">{term ? 'No se encontró.' : 'Aún no hay productos para vender.'}</li>}
      </ul>
      <select value={method} onChange={(e) => setMethod(e.target.value)} className="input">
        <option value="cash">Efectivo</option>
        <option value="transfer">Transferencia</option>
        <option value="card">Tarjeta</option>
      </select>
      {method !== 'cash' && (
        <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Número de boleta o autorización" className="input" />
      )}
      {msg && <p className="text-sm text-slate-700">{msg}</p>}
      <button type="button" className="btn-primary" disabled={pending || !total} onClick={charge}>
        {pending ? 'Cobrando...' : `Cobrar ${q(total)}`}
      </button>
    </section>
  )
}