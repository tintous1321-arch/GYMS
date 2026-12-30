import Link from 'next/link'
import Nav from './nav'

export default function GymShell({
  tenantName, email, role, canWrite, daysLeft, logoutAction, switcher, bell, children,
}: {
  tenantName: string
  email: string | undefined
  role: 'owner' | 'manager' | 'staff'
  switcher: React.ReactNode
  bell: React.ReactNode
  canWrite: boolean
  daysLeft: number | null
  logoutAction: () => void | Promise<void>
  children: React.ReactNode
}) {
  const initial = tenantName.trim().charAt(0).toUpperCase() || 'G'
  const roleLabel = role === 'owner' ? 'Dueño' : role === 'manager' ? 'Encargado' : 'Cajero'

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-800">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-4 md:flex">
        <div className="mb-6 flex items-center gap-3 px-2">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-600 text-sm font-extrabold text-white">{initial}</div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{tenantName}</p>
            <p className="text-xs text-slate-500">{roleLabel}</p>
          </div>
        </div>
        <Nav role={role} />
        <div className="mt-auto border-t border-slate-200 pt-4">
          <p className="truncate px-2 text-xs text-slate-500">{email}</p>
          <form action={logoutAction} className="mt-2">
            <button className="btn-ghost w-full">Salir</button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-slate-200 bg-white md:hidden">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-sm font-extrabold text-white">{initial}</div>
            <p className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900">{tenantName}</p>
            {bell}
            <form action={logoutAction}>
              <button className="btn-ghost px-3 py-1.5">Salir</button>
            </form>
          </div>
          <div className="px-2 pb-2">
            <Nav role={role} horizontal />
          </div>
        </header>

        {bell && <div className="hidden justify-end border-b border-slate-200 bg-white px-6 py-2 md:flex">{bell}</div>}
        {switcher}
        {(!canWrite || (daysLeft !== null && daysLeft <= 7)) && (
          <p className="border-b border-amber-200 bg-amber-50 px-6 py-2 text-sm text-amber-800">
            {!canWrite
              ? 'El servicio está suspendido o vencido: solo lectura.'
              : daysLeft! < 0 ? 'Tu suscripción venció.' : `Tu suscripción vence ${daysLeft === 0 ? 'hoy' : `en ${daysLeft} día(s)`}.`}{' '}
            {role === 'owner'
              ? <Link href="/suscripcion" className="font-semibold underline">Renovar</Link>
              : 'Avisa al dueño para renovar.'}
          </p>
        )}
        <div className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">{children}</div>
      </div>
    </div>
  )
}