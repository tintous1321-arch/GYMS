'use client'

import { useActionState, useEffect, useRef } from 'react'
import { checkIn, type CheckInResult } from './actions'
import { fmtDate } from '@/lib/format'

export default function Scanner() {
  const [res, action, pending] = useActionState<CheckInResult, FormData>(checkIn, {})
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (res.at) {
      if (input.current) input.current.value = ''
      input.current?.focus()
    }
  }, [res.at])

  const tone = res.error
    ? 'border-amber-200 bg-amber-50'
    : res.allowed
      ? 'border-emerald-200 bg-emerald-50'
      : 'border-red-200 bg-red-50'
  const text = res.error ? 'text-amber-600' : res.allowed ? 'text-emerald-600' : 'text-red-600'

  return (
    <div className="flex flex-col gap-4">
      <form action={action} className="flex gap-2">
        <input ref={input} name="code" autoFocus autoComplete="off" disabled={pending}
          placeholder="Escanea el QR o escribe el código" className="input-lg" />
        <button disabled={pending} className="btn-primary px-8 text-base">Validar</button>
      </form>

      {res.at ? (
        <div className={`flex items-center gap-5 rounded-2xl border p-6 ${tone}`}>
          {res.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={res.photo_url} alt="" className="h-28 w-28 shrink-0 rounded-xl object-cover" />
          ) : (
            <div className={`grid h-28 w-28 shrink-0 place-items-center rounded-xl bg-white shadow-sm text-5xl font-bold ${text}`}>
              {res.error ? '!' : res.allowed ? '✓' : '✕'}
            </div>
          )}
          <div className="min-w-0">
            {res.error ? (
              <p className={`text-xl font-semibold ${text}`}>{res.error}</p>
            ) : (
              <>
                <p className={`text-3xl font-extrabold tracking-tight ${text}`}>
                  {res.allowed ? 'ACCESO PERMITIDO' : 'ACCESO DENEGADO'}
                </p>
                {res.name && <p className="mt-1 truncate text-xl font-medium text-slate-900">{res.name}</p>}
                <p className="mt-1 text-slate-600">
                  {res.allowed
                    ? `Vence ${res.ends_on ? fmtDate(res.ends_on) : ''} · ${res.days_left} día(s) restantes`
                    : res.reason}
                </p>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="grid h-40 place-items-center rounded-2xl border border-dashed border-slate-300 text-slate-500">
          Esperando lectura…
        </div>
      )}
    </div>
  )
}