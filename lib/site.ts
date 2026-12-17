// Todo lo editable de la portada y del pago vive aquí. Los valores son EJEMPLOS: cámbialos.
export const SITE = {
  name: 'GymFlow',
  tagline: 'Control de acceso, membresías y caja para tu gimnasio, en un solo sistema.',
  currency: 'Q',
  whatsapp: '50200000000', // solo dígitos con código de país
  email: 'contacto@ejemplo.com',
  bank: {
    bank: 'Banco de ejemplo',
    account: '000-000000-0',
    holder: 'Nombre del titular',
    type: 'Monetaria',
  },
}

export type PlanId = 'basic' | 'pro'

export const PLANS: { id: PlanId; name: string; price: number; description: string; features: string[]; highlight?: boolean }[] = [
  {
    id: 'basic',
    name: 'Básico',
    price: 250,
    description: 'Para gimnasios que empiezan.',
    features: ['Acceso con código QR', 'Miembros y membresías', 'Cobros y caja diaria', 'Historial de accesos'],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 450,
    description: 'Control total del gimnasio.',
    features: ['Todo lo del plan Básico', 'Acceso con huella y rostro', 'Inventario y ventas', 'Clases y reservas', 'Varias sucursales'],
    highlight: true,
  },
]

export const planById = (id: string | null | undefined) => PLANS.find((p) => p.id === id)

export const money = (n: number) => `${SITE.currency}${n.toLocaleString('es', { minimumFractionDigits: 0 })}`