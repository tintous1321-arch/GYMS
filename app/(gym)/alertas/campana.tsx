'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { fmtDateTime } from '@/lib/format'
import { marcarVista, resolverCambio } from './actions'

export type Aviso = { id: string; message: string; created_at: string; seen_at: string | null }
export type Cambio = { id: string; miembro: string; tipo: string; nuevo: string | null; motivo: string }

export default function Campana({ avisos, cambios, sinVer }: { avisos: Aviso[]; cambios: Cambio[]; sinVer: number }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const total = sinVer + cambios.length

  // se cierra al tocar fuera o con Escape
  useEffect(() => {
    if (!open) return
    const fuera = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', fuera)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('pointerdown', fuera)
      document.removeEventListener('keydown', tecla)
    }
  }, [open])

  return (
    <div ref={box} className="relative">
      <button type="button" aria-label={`Alertas: ${total} pendientes`} aria-expanded={open}
        className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        onClick={() => { if (!open) router.refresh(); setOpen(!open) }}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0" />
        </svg>
        {total > 0 && (
          <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-red-600 px-1 text-center text-[10px] font-bold leading-4 text-white">
            {total > 99 ? '99+' : total}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-x-4 top-16 z-50 max-h-[70vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 text-xs shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80">
          {cambios.length > 0 && (
            <>
              <h2 className="mb-1 font-semibold text-slate-900">Cambios por aprobar</h2>
              <ul className="mb-3 divide-y divide-slate-100">
                {cambios.map((c) => (
                  <li key={c.id} className="py-2">
                    <p className="text-slate-800">{c.miembro} · {c.tipo}{c.nuevo ? ` → ${c.nuevo}` : ''}</p>
                    <p className="text-slate-500">{c.motivo}</p>
                    <div className="mt-1 flex gap-3">
                      <form action={resolverCambio.bind(null, c.id, true)}><button className="font-semibold text-brand-600">Aprobar</button></form>
                      <form action={resolverCambio.bind(null, c.id, false)}><button className="font-semibold text-slate-500">Rechazar</button></form>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          <h2 className="mb-1 font-semibold text-slate-900">Avisos</h2>
          {avisos.length === 0 && <p className="py-2 text-slate-500">No hay avisos.</p>}
          <ul className="divide-y divide-slate-100">
            {avisos.map((a) => (
              <li key={a.id} className="flex items-start gap-2 py-2">
                <div className="min-w-0 flex-1">
                  <p className={a.seen_at ? 'text-slate-400' : 'font-semibold text-slate-800'}>{a.message}</p>
                  <p className="text-slate-400">{fmtDateTime(a.created_at)}</p>
                </div>
                {!a.seen_at && (
                  <form action={marcarVista.bind(null, a.id)}><button className="font-semibold text-brand-600">Visto</button></form>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}