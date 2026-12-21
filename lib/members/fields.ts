// Datos del miembro que se piden en el formulario y cómo se validan.
// Obligatorios: nombre y teléfono. Opcionales: correo, DPI y fecha de nacimiento.

export type MemberFields = {
  full_name: string
  phone: string
  email: string | null
  document_id: string | null
  birth_date: string | null
}

const optional = (f: FormData, key: string) => {
  const v = String(f.get(key) ?? '').trim()
  return v === '' ? null : v
}

export function parseMemberForm(f: FormData): { fields: MemberFields } | { error: string } {
  const full_name = String(f.get('full_name') ?? '').trim()
  const phone = String(f.get('phone') ?? '').trim()

  if (!full_name) return { error: 'El nombre es obligatorio' }
  if (phone.replace(/\D/g, '').length < 8) return { error: 'El teléfono es obligatorio (mínimo 8 dígitos)' }

  return {
    fields: {
      full_name,
      phone,
      email: optional(f, 'email'),
      document_id: optional(f, 'document_id'),
      birth_date: optional(f, 'birth_date'),
    },
  }
}