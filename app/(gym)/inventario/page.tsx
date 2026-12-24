import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import Sell from './sell'
import { ProductForm, ProductRow, type Product } from './manage'

export default async function InventarioPage() {
  const ctx = await requireTenant()
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('product_list', { p_tenant: ctx.tenantId })
  if (error) {
    console.error('product_list:', error.code, error.message)
    return <p className="card text-red-600">No se pudo cargar el inventario.</p>
  }
  const products = (data ?? []) as Product[]
  const manage = ctx.role !== 'staff' && ctx.canWrite

  return (
    <main className="flex flex-col gap-6">
      <div>
        <h1 className="page-title">Inventario</h1>
        <p className="page-sub">¿Vendes productos en tu gym? Lleva tu control aquí también.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {ctx.canWrite && (
          <Sell products={products.filter((p) => p.active).map((p) => ({ id: p.id, name: p.name, price: Number(p.price), stock: p.stock }))} />
        )}
        {manage && (
          <section className="card flex flex-col gap-3">
            <h2 className="font-semibold text-slate-900">Mis productos</h2>
            <ProductForm />
            <ul className="flex flex-col divide-y divide-slate-100">
              {products.map((p) => <ProductRow key={`${p.id}-${p.name}-${p.price}-${p.min_stock}`} p={p} isOwner={ctx.role === 'owner'} />)}
            </ul>
          </section>
        )}
      </div>
    </main>
  )
}