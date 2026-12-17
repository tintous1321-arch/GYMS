import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'

export default async function MiembrosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const ctx = await requireTenant()
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('members')
    .select('id, full_name, phone, member_code, status')
    .eq('tenant_id', ctx.tenantId)
    .order('full_name')
    .limit(100)

  const term = (q ?? '').replace(/[,()%*]/g, ' ').trim()
  if (term) {
    query = query.or(`full_name.ilike.%${term}%,phone.ilike.%${term}%,member_code.ilike.%${term}%`)
  }
  const { data: members, error } = await query
  if (error) console.error('miembros:', error.code, error.message)

  return (
    <main className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold">Miembros</h1>
        {ctx.canWrite && (
          <Link href="/miembros/nuevo" className="rounded bg-blue-600 px-4 py-2 text-white">
            Nuevo miembro
          </Link>
        )}
      </div>

      <form className="flex max-w-md gap-2">
        <input name="q" defaultValue={q ?? ''} placeholder="Buscar por nombre, teléfono o código"
          className="flex-1 rounded border p-2" />
        <button className="rounded border px-4">Buscar</button>
      </form>

      <ul className="flex flex-col divide-y">
        {(members ?? []).map((m) => (
          <li key={m.id} className="py-2">
            <Link href={`/miembros/${m.id}`} className="hover:underline">
              {m.full_name}
            </Link>
            <span className="text-sm text-gray-500"> · {m.phone ?? 'sin teléfono'} · {m.member_code}</span>
            {m.status === 'inactive' && <span className="ml-2 text-sm text-red-600">inactivo</span>}
          </li>
        ))}
        {(members ?? []).length === 0 && <li className="py-2">Sin resultados.</li>}
      </ul>
    </main>
  )
}