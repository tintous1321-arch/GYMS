'use client'

import { startTransition, useActionState, useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'
import Camera from '@/components/camara'
import { readFace } from '@/lib/face'
import { checkIn, type CheckInResult } from './actions'
import { fmtDate } from '@/lib/format'

export default function Scanner() {
  const [res, action, pending] = useActionState<CheckInResult, FormData>(checkIn, {})
  const input = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState<'' | 'qr' | 'face'>('')
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const lastQr = useRef('')
  const faceSeen = useRef(false) // ya reconocido: esperar a que se quite
  const waitUntil = useRef(0)

  function send(name: 'code' | 'face', value: string) {
    const fd = new FormData()
    fd.set(name, value)
    startTransition(() => action(fd))
  }

  async function onFrame(video: HTMLVideoElement) {
    if (pending || Date.now() < waitUntil.current) return
    if (mode === 'qr') {
      const c = (canvas.current ??= document.createElement('canvas'))
      c.width = video.videoWidth
      c.height = video.videoHeight
      const g = c.getContext('2d', { willReadFrequently: true })!
      g.drawImage(video, 0, 0)
      const found = jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height)
      if (!found) { lastQr.current = ''; return }
      if (found.data === lastQr.current) return
      lastQr.current = found.data
      send('code', found.data)
    } else {
      const face = await readFace(video)
      if (!face) { faceSeen.current = false; return }
      if (faceSeen.current) return
      waitUntil.current = Date.now() + 2500
      send('face', JSON.stringify(face))
    }
  }

  useEffect(() => {
    if (res.name) faceSeen.current = true
  }, [res.at, res.name])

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

      <div className="flex gap-2">
        {([['qr', 'Cámara QR'], ['face', 'Reconocer rostro']] as const).map(([m, label]) => (
          <button key={m} type="button" onClick={() => setMode(mode === m ? '' : m)}
            className={mode === m ? 'btn-primary' : 'btn-ghost'}>
            {mode === m ? 'Cerrar cámara' : label}
          </button>
        ))}
      </div>
      {mode && <Camera key={mode} onFrame={onFrame} />}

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