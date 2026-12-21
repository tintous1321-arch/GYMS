'use client'

import { useActionState } from 'react'

export type MemberValues = Partial<Record<
  'full_name' | 'phone' | 'document_id' | 'email' | 'notes' | 'birth_date' | 'gender' |
  'address' | 'emergency_name' | 'emergency_phone', string | null>>

function Field({ label, className = '', children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-xs font-medium text-slate-500">{label}</span>
      {children}
    </label>
  )
}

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
    <form action={run} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Nombre completo *" className="sm:col-span-2">
        <input name="full_name" required defaultValue={v('full_name')} className="input" />
      </Field>
      <Field label="Teléfono"><input name="phone" defaultValue={v('phone')} className="input" /></Field>
      <Field label="Documento (DPI)"><input name="document_id" defaultValue={v('document_id')} className="input" /></Field>
      <Field label="Correo"><input name="email" type="email" defaultValue={v('email')} className="input" /></Field>
      <Field label="Fecha de nacimiento"><input name="birth_date" type="date" defaultValue={v('birth_date')} className="input" /></Field>
      <Field label="Género">
        <select name="gender" defaultValue={v('gender')} className="input">
          <option value="">Sin indicar</option>
          <option value="M">Masculino</option>
          <option value="F">Femenino</option>
          <option value="O">Otro</option>
        </select>
      </Field>
      <Field label="Dirección"><input name="address" defaultValue={v('address')} className="input" /></Field>
      <Field label="Contacto de emergencia"><input name="emergency_name" defaultValue={v('emergency_name')} className="input" /></Field>
      <Field label="Teléfono de emergencia"><input name="emergency_phone" defaultValue={v('emergency_phone')} className="input" /></Field>
      <Field label="Notas" className="sm:col-span-2">
        <textarea name="notes" rows={3} defaultValue={v('notes')} className="input" />
      </Field>
      {msg && <p className="text-sm text-slate-600 sm:col-span-2">{msg}</p>}
      <button disabled={pending} className="btn-primary sm:col-span-2">
        {pending ? 'Guardando...' : submitLabel}
      </button>
    </form>
  )
}