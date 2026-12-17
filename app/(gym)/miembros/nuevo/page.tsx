import { requireTenant } from '@/lib/tenant/context'
import MemberForm from '../member-form'
import { createMember } from '../actions'

export default async function NuevoMiembroPage() {
  const ctx = await requireTenant()
  if (!ctx.canWrite) return <p>El servicio está suspendido: solo lectura.</p>

  return (
    <main className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Nuevo miembro</h1>
      <MemberForm action={createMember} submitLabel="Crear miembro" />
    </main>
  )
}