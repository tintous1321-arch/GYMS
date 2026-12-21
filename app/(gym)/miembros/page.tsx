import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { requireTenant } from '@/lib/tenant/context'
import { vigencia, todayGT } from '@/lib/format'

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
    .select('id, full_name, phone, member_code, status, memberships!memberships_member_id_fkey(ends_on)')
    .eq('tenant_id', ctx.tenantId)
    .is('memberships.voided_at', null)
    .order('full_name')
    .limit(100)

  const term = (q ?? '').replace(/[,()%*]/g, ' ').trim()
  if (term) {
    query = query.or(`full_name.ilike.%${term}%,phone.ilike.%${term}%,member_code.ilike.%${term}%`)
  }
  const { data: members, error } = await query
  if (error) console.error('miembros:', error.code, error.message)

  const today = todayGT()
  const badge = { none: 'badge-muted', ok: 'badge-ok', soon: 'badge-warn', expired: 'badge-bad' } as const

  return (
    <main className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">Miembros</h1>
          <p className="page-sub">{(members ?? []).length} {term ? 'resultado(s)' : 'miembro(s)'}</p>
        </div>
        {ctx.canWrite && <Link href="/miembros/nuevo" className="btn-primary">+ Nuevo miembro</Link>}
      </div>

      <form className="flex max-w-lg gap-2">
        <input name="q" defaultValue={q ?? ''} placeholder="Buscar por nombre, teléfono o código" className="input" />
        <button className="btn-ghost">Buscar</button>
      </form>

      <div className="card divide-y divide-slate-100 p-0">
        {(members ?? []).map((m) => {
          const ends = (m.memberships ?? []).reduce<string | null>((max, x) => (!max || x.ends_on > max ? x.ends_on : max), null)
          const v = vigencia(ends, today)
          return (
            <Link key={m.id} href={`/miembros/${m.id}`}
              className="flex items-center gap-4 px-5 py-3.5 transition first:rounded-t-xl last:rounded-b-xl hover:bg-slate-50">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
                {m.full_name.trim().charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-800">{m.full_name}</p>
                <p className="truncate text-xs text-slate-500">{m.phone ?? 'sin teléfono'} · {m.member_code}</p>
              </div>
              {m.status === 'inactive' && <span className="badge-muted">Inactivo</span>}
              <span className={badge[v.kind]}>{v.label}</span>
            </Link>
          )
        })}
        {(members ?? []).length === 0 && <p className="px-5 py-10 text-center text-sm text-slate-500">Sin resultados.</p>}
      </div>
    </main>
  )
}