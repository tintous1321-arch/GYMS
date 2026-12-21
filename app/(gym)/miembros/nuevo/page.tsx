import { requireTenant } from '@/lib/tenant/context'
import MemberForm from '../member-form'
import { createMember } from '../actions'

export default async function NuevoMiembroPage() {
  const ctx = await requireTenant()
  if (!ctx.canWrite) return <p className="card text-slate-500">El servicio está suspendido: solo lectura.</p>

  return (
    <main className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="page-title">Nuevo miembro</h1>
        <p className="page-sub">Al guardarlo se genera su código QR</p>
      </div>
      <div className="card">
        <MemberForm action={createMember} submitLabel="Crear miembro" />
      </div>
    </main>
  )
}