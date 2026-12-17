import Link from 'next/link'
import { requireTenant } from '@/lib/tenant/context'
import { logout } from '../login/actions'

export default async function GymLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireTenant()

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center gap-4 border-b px-6 py-3">
        <strong>{ctx.tenantName}</strong>
        <nav className="flex gap-4 text-sm">
          <Link href="/recepcion">Recepción</Link>
          <Link href="/miembros">Miembros</Link>
        </nav>
        <span className="ml-auto text-sm text-gray-500">
          {ctx.email} · {ctx.role === 'owner' ? 'Dueño' : 'Staff'}
        </span>
        <form action={logout}>
          <button className="rounded border px-3 py-1 text-sm">Salir</button>
        </form>
      </header>
      {!ctx.canWrite && (
        <p className="bg-amber-100 px-6 py-2 text-sm text-amber-900">
          El servicio está suspendido: solo lectura. Contacta al proveedor para renovar.
        </p>
      )}
      <div className="flex-1 p-6">{children}</div>
    </div>
  )
}