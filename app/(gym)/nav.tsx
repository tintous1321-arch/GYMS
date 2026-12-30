'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const ICONS = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2v2h-2zM18 14h2v2h-2z',
  users: 'M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75',
  cash: 'M3 7h18v12H3zM3 7l2-3h14l2 3M16 13h2',
  tag: 'M20 12l-8 8-9-9V3h8zM7.5 7.5h.01',
  card: 'M3 6h18v12H3zM3 10h18M7 15h4',
  badge: 'M5 3h14v18H5zM12 11a2 2 0 100-4 2 2 0 000 4zM9 16c0-4 6-4 6 0',
  clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  store: 'M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6',
  cart: 'M3 4h2l2 12h11l2-8H6M9 20h.01M17 20h.01',
} as const

type Role = 'owner' | 'manager' | 'staff'

const ITEMS: { href: string; label: string; icon: keyof typeof ICONS; ownerOnly?: boolean; manage?: boolean }[] = [
  { href: '/inicio', label: 'Inicio', icon: 'home', ownerOnly: true },
  { href: '/sucursales', label: 'Sucursales', icon: 'store', ownerOnly: true },
  { href: '/recepcion', label: 'Recepción', icon: 'qr' },
  { href: '/miembros', label: 'Miembros', icon: 'users' },
  { href: '/caja', label: 'Caja', icon: 'cash' },
  { href: '/planes', label: 'Planes', icon: 'tag' },
  { href: '/inventario', label: 'Inventario', icon: 'box' },
  { href: '/compras', label: 'Compras', icon: 'cart', manage: true },
  { href: '/empleados', label: 'Empleados', icon: 'badge', ownerOnly: true },
  { href: '/alertas', label: 'Alertas', icon: 'clock', ownerOnly: true },
  { href: '/actividad', label: 'Actividad', icon: 'clock', ownerOnly: true },
  { href: '/suscripcion', label: 'Suscripción', icon: 'card', ownerOnly: true },
]

export default function Nav({ role, horizontal = false }: { role: Role; horizontal?: boolean }) {
  const path = usePathname()
  const items = ITEMS.filter((i) => (!i.ownerOnly || role === 'owner') && (!i.manage || role !== 'staff'))

  return (
    <nav className={horizontal ? 'flex gap-1 overflow-x-auto' : 'flex flex-col gap-1'}>
      {items.map((i) => {
        const active = path === i.href || path.startsWith(`${i.href}/`)
        return (
          <Link
            key={i.href}
            href={i.href}
            className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              active ? 'bg-brand-50 text-brand-700' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d={ICONS[i.icon]} />
            </svg>
            {i.label}
          </Link>
        )
      })}
    </nav>
  )
}