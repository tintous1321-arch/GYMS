import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { fmtDateTime } from '@/lib/format'

const KIND: Record<string, string> = { purchase: 'Entrada', sale: 'Venta', adjust: 'Ajuste', void: 'Anulación' }

export default async function MovimientosPage() {
  const ctx = await requireTenant()
  if (ctx.role !== 'owner') redirect('/inventario')
  const supabase = await createClient()
  const [moves, products, users] = await Promise.all([
    supabase.from('stock_movements').select('id, product_id, quantity, kind, note, created_by, created_at')
      .eq('tenant_id', ctx.tenantId).eq('branch_id', ctx.branchId)
      .order('created_at', { ascending: false }).limit(100),
    supabase.from('products').select('id, name').eq('tenant_id', ctx.tenantId),
    supabase.from('tenant_users').select('user_id, role, full_name').eq('tenant_id', ctx.tenantId),
  ])
  const error = moves.error ?? products.error ?? users.error
  if (error) {
    console.error('movimientos:', error.code, error.message)
    return <p className="card text-red-600">No se pudieron cargar los movimientos.</p>
  }
  const product = new Map((products.data ?? []).map((p) => [p.id, p.name]))
  const person = new Map((users.data ?? []).map((u) => [u.user_id, u.role === 'owner' ? 'Dueño' : u.full_name]))

  return (
    <main className="flex max-w-2xl flex-col gap-4">
      <div>
        <h1 className="page-title">Movimientos</h1>
        <p className="page-sub">Los últimos 100 de esta sucursal</p>
      </div>
      <section className="card">
        <ul className="flex flex-col divide-y divide-slate-100 text-sm">
          {(moves.data ?? []).map((m) => (
            <li key={m.id} className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-slate-900">{KIND[m.kind] ?? m.kind} · {product.get(m.product_id) ?? 'Producto'}</p>
                <p className="text-xs text-slate-500">
                  {person.get(m.created_by) ?? 'Sin nombre'} · {fmtDateTime(m.created_at)}
                  {m.kind === 'adjust' && m.note ? ` · ${m.note}` : ''}
                </p>
              </div>
              <span className={`font-semibold ${m.quantity < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
              </span>
            </li>
          ))}
          {(moves.data ?? []).length === 0 && <li className="py-3 text-slate-500">Sin movimientos.</li>}
        </ul>
      </section>
    </main>
  )
}