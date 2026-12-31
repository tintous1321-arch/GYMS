import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { ProductForm, ProductRow, type Product } from '../manage'

export default async function ProductosPage() {
  const ctx = await requireTenant()
  if (ctx.role === 'staff') redirect('/inventario')
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('product_list', { p_tenant: ctx.tenantId })
  if (error) {
    console.error('product_list:', error.code, error.message)
    return <p className="card text-red-600">No se pudieron cargar los productos.</p>
  }
  const products = (data ?? []) as Product[]
  const low = products.filter((p) => p.active && p.stock <= p.min_stock)

  return (
    <main className="flex max-w-2xl flex-col gap-4">
      <h1 className="page-title">Productos</h1>
      {low.length > 0 && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Por agotarse: {low.map((p) => `${p.name} (${p.stock})`).join(', ')}
        </p>
      )}
      <section className="card flex flex-col gap-3">
        {ctx.canWrite && <ProductForm />}
        <ul className="flex flex-col divide-y divide-slate-100">
          {products.map((p) => ctx.canWrite
            ? <ProductRow key={`${p.id}-${p.name}-${p.price}-${p.min_stock}`} p={p} isOwner={ctx.role === 'owner'} />
            : <li key={p.id} className="py-2 text-sm">{p.name} · {p.stock} en existencia</li>)}
        </ul>
      </section>
    </main>
  )
}