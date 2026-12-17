'use client'

import { useActionState, useEffect, useRef } from 'react'
import { checkIn, type CheckInResult } from './actions'

export default function Scanner() {
  const [res, action, pending] = useActionState<CheckInResult, FormData>(checkIn, {})
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (res.at) {
      if (input.current) input.current.value = ''
      input.current?.focus()
    }
  }, [res.at])

  const color = res.error
    ? 'bg-amber-100 text-amber-900'
    : res.allowed
      ? 'bg-green-100 text-green-900'
      : res.at
        ? 'bg-red-100 text-red-900'
        : ''

  return (
    <div className="flex max-w-xl flex-col gap-4">
      <form action={action} className="flex gap-2">
        <input ref={input} name="code" autoFocus autoComplete="off" disabled={pending}
          placeholder="Escanea el QR del miembro" className="flex-1 rounded border p-3 text-lg" />
        <button disabled={pending} className="rounded bg-blue-600 px-5 text-white disabled:opacity-50">
          Validar
        </button>
      </form>

      {res.at && (
        <div className={`flex items-center gap-4 rounded p-5 ${color}`}>
          {res.photo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={res.photo_url} alt="" className="h-24 w-24 rounded object-cover" />
          )}
          <div>
            {res.error ? (
              <p className="text-lg font-semibold">{res.error}</p>
            ) : (
              <>
                <p className="text-2xl font-bold">{res.allowed ? 'ACCESO PERMITIDO' : 'ACCESO DENEGADO'}</p>
                {res.name && <p className="text-lg">{res.name}</p>}
                {res.allowed ? (
                  <p>Vence {res.ends_on} · {res.days_left} día(s) restantes</p>
                ) : (
                  <p>{res.reason}</p>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}