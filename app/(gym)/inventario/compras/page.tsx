import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { todayGT, fmtDateTime, q } from '@/lib/format'
import PurchaseForm from './form'
import { anotarCosto } from './actions'

type Profit = { sales: number; cost: number; no_cost: number; missing: { id: string; name: string }[] }

export default async function ComprasPage() {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') redirect('/inventario')
  const supabase = await createClient()

  const [list, profit, history] = await Promise.all([
    supabase.rpc('product_list', { p_tenant: ctx.tenantId }),
    supabase.rpc('product_profit', { p_tenant: ctx.tenantId, p_from: `${todayGT().slice(0, 7)}-01T00:00:00-06:00` }),
    supabase.from('purchases').select('id, supplier, note, total, from_cash, created_at')
      .eq('tenant_id', ctx.tenantId).order('created_at', { ascending: false }).limit(20),
  ])
  const error = list.error ?? profit.error ?? history.error
  if (error) {
    console.error('compras:', error.code, error.message)
    return <p className="card text-red-600">No se pudieron cargar las compras.</p>
  }
  const products = (list.data ?? []) as { id: string; name: string; price: number }[]
  const p = profit.data as Profit

  return (
    <main className="flex max-w-2xl flex-col gap-6">
      <div>
        <Link href="/inventario" className="text-sm underline">← Inventario</Link>
        <h1 className="page-title">Compras y ganancias</h1>
      </div>

      <section className="card">
        <h2 className="mb-2 font-semibold text-slate-900">Este mes</h2>
        <p className="text-slate-600">Vendido: {q(Number(p.sales))} · Costo: {q(Number(p.cost))}</p>
        <p className="text-2xl font-bold text-brand-600">Ganancia: {q(Number(p.sales) - Number(p.cost))}</p>
        {Number(p.no_cost) > 0 && <p className="text-sm text-amber-700">Aparte, {q(Number(p.no_cost))} vendidos sin costo anotado.</p>}
      </section>

      {p.missing.length > 0 && (
        <section className="card flex flex-col gap-2">
          <h2 className="font-semibold text-slate-900">Falta el costo de estas existencias</h2>
          {p.missing.map((m) => (
            <form key={m.id} action={anotarCosto} className="flex items-center gap-2">
              <input type="hidden" name="id" value={m.id} />
              <span className="min-w-0 flex-1 truncate">{m.name}</span>
              <input name="cost" inputMode="decimal" required placeholder="Costo c/u" className="input max-w-32" />
              <button className="btn-ghost px-3 py-1.5">Guardar</button>
            </form>
          ))}
        </section>
      )}

      {ctx.canWrite && <PurchaseForm products={products.map((x) => ({ id: x.id, name: x.name, price: Number(x.price) }))} />}

      <section className="card">
        <h2 className="mb-2 font-semibold text-slate-900">Historial de compras</h2>
        <ul className="flex flex-col divide-y divide-slate-100 text-sm">
          {(history.data ?? []).map((h) => (
            <li key={h.id} className="flex gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-slate-900">{h.supplier ?? 'Compra'} · {fmtDateTime(h.created_at)}</p>
                <p className="text-xs text-slate-500">{h.from_cash ? 'Pagada de la caja' : 'Pagada aparte'}{h.note ? ` · ${h.note}` : ''}</p>
              </div>
              <span className="font-semibold">{q(Number(h.total))}</span>
            </li>
          ))}
          {(history.data ?? []).length === 0 && <li className="py-3 text-slate-500">Aún no hay compras.</li>}
        </ul>
      </section>
    </main>
  )
}