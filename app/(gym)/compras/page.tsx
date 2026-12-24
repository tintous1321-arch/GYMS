import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { fmtDate, q, todayGT } from '@/lib/format'
import PurchaseForm from './purchase-form'
import { anotarCosto } from './actions'

type Profit = { sales: number; cost: number; missing: { id: string; name: string }[] }

export default async function ComprasPage() {
  const ctx = await requireTenant()
  if (ctx.role === 'staff') redirect('/recepcion')
  const supabase = await createClient()
  const isOwner = ctx.role === 'owner'

  const [{ data: products }, { data: history }, profit] = await Promise.all([
    supabase.rpc('product_list', { p_tenant: ctx.tenantId }),
    supabase.from('purchases').select('id, supplier, total, from_cash, created_at')
      .eq('tenant_id', ctx.tenantId).order('created_at', { ascending: false }).limit(20),
    isOwner
      ? supabase.rpc('product_profit', { p_tenant: ctx.tenantId, p_from: `${todayGT().slice(0, 7)}-01T00:00:00-06:00` })
      : null,
  ])
  const p = (profit?.data ?? null) as Profit | null

  return (
    <main className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="page-title">Compras</h1>
        <p className="page-sub">
          Mercadería que entra a esta sucursal
          {p ? ` · ganancia de productos este mes: ${q(Number(p.sales) - Number(p.cost))}` : ''}
        </p>
      </div>

      {p && p.missing.length > 0 && (
        <section className="card flex flex-col gap-2">
          <h2 className="font-semibold text-slate-900">Anota el costo de lo que ya tenías</h2>
          {p.missing.map((m) => (
            <form key={m.id} action={anotarCosto} className="flex items-center gap-2 text-sm">
              <input type="hidden" name="id" value={m.id} />
              <span className="flex-1">{m.name}</span>
              <input name="cost" type="number" min="0" step="0.01" required placeholder="Costo c/u" className="input max-w-32" />
              <button className="btn-ghost px-3 py-1.5">Guardar</button>
            </form>
          ))}
        </section>
      )}

      {ctx.canWrite && (
        <PurchaseForm isOwner={isOwner}
          products={(products ?? []).map((x: { id: string; name: string; price: number }) => ({ id: x.id, name: x.name, price: Number(x.price) }))} />
      )}

      <section className="card">
        <h2 className="mb-2 font-semibold text-slate-900">Últimas compras</h2>
        <ul className="flex flex-col divide-y divide-slate-100 text-sm">
          {(history ?? []).map((h) => (
            <li key={h.id} className="flex justify-between gap-3 py-2">
              <span>
                {fmtDate(new Date(h.created_at).toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' }))}
                {h.supplier ? ` · ${h.supplier}` : ''}{h.from_cash ? ' · de caja' : ''}
              </span>
              <span className="font-semibold">{q(Number(h.total))}</span>
            </li>
          ))}
          {(history ?? []).length === 0 && <li className="py-3 text-slate-500">Aún no hay compras.</li>}
        </ul>
      </section>
    </main>
  )
}