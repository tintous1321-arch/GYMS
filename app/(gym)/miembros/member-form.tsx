'use client'

import { useActionState } from 'react'

export type MemberValues = Partial<Record<
  'full_name' | 'phone' | 'document_id' | 'email' | 'notes' | 'birth_date' | 'gender' |
  'address' | 'emergency_name' | 'emergency_phone', string | null>>

const field = 'rounded border p-2'

export default function MemberForm({
  action, initial = {}, submitLabel,
}: {
  action: (prev: string, fd: FormData) => Promise<string | void>
  initial?: MemberValues
  submitLabel: string
}) {
  const [msg, run, pending] = useActionState(
    async (prev: string, fd: FormData) => (await action(prev, fd)) ?? '', '')
  const v = (k: keyof MemberValues) => initial[k] ?? ''

  return (
    <form action={run} className="grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
      <input name="full_name" required placeholder="Nombre completo" defaultValue={v('full_name')} className={`${field} sm:col-span-2`} />
      <input name="phone" placeholder="Teléfono" defaultValue={v('phone')} className={field} />
      <input name="document_id" placeholder="Documento (DPI)" defaultValue={v('document_id')} className={field} />
      <input name="email" type="email" placeholder="Correo" defaultValue={v('email')} className={field} />
      <input name="birth_date" type="date" defaultValue={v('birth_date')} className={field} />
      <select name="gender" defaultValue={v('gender')} className={field}>
        <option value="">Género</option>
        <option value="M">Masculino</option>
        <option value="F">Femenino</option>
        <option value="O">Otro</option>
      </select>
      <input name="address" placeholder="Dirección" defaultValue={v('address')} className={field} />
      <input name="emergency_name" placeholder="Contacto de emergencia" defaultValue={v('emergency_name')} className={field} />
      <input name="emergency_phone" placeholder="Teléfono de emergencia" defaultValue={v('emergency_phone')} className={field} />
      <textarea name="notes" placeholder="Notas" defaultValue={v('notes')} className={`${field} sm:col-span-2`} />
      {msg && <p className="sm:col-span-2 text-sm">{msg}</p>}
      <button disabled={pending} className="rounded bg-blue-600 p-3 text-white disabled:opacity-50 sm:col-span-2">
        {pending ? 'Guardando...' : submitLabel}
      </button>
    </form>
  )
}