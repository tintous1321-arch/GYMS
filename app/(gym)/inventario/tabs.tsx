'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Tabs({ role }: { role: 'owner' | 'manager' | 'staff' }) {
  const path = usePathname()
  const tabs = [
    
    { href: '/inventario/productos', label: 'Productos', show: role !== 'staff' },
    { href: '/inventario/compras', label: 'Compras', show: role !== 'staff' },
    { href: '/inventario/movimientos', label: 'Movimientos', show: role === 'owner' },
  ].filter((t) => t.show)

  return (
    <nav className="flex gap-2 overflow-x-auto">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href}
          className={`shrink-0 ${path === t.href ? 'btn-primary' : 'btn-ghost'} px-4 py-2`}>
          {t.label}
        </Link>
      ))}
    </nav>
  )
}