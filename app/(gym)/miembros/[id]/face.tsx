'use client'

import { useRef, useState } from 'react'
import Camera from '@/components/camara'
import { readFace } from '@/lib/face'
import { saveFace, deleteFace } from './face-actions'

export default function FaceEnroll({ memberId, enrolled }: { memberId: string; enrolled: boolean }) {
  const [open, setOpen] = useState(false)
  const [consent, setConsent] = useState(false)
  const [msg, setMsg] = useState('')
  const samples = useRef<number[][]>([])

  // Toma 3 lecturas y guarda el promedio
  async function onFrame(video: HTMLVideoElement) {
    if (samples.current.length >= 3) return
    const face = await readFace(video)
    if (!face) return setMsg('Mira de frente a la cámara…')
    samples.current.push(face)
    setMsg(`Capturando ${samples.current.length}/3…`)
    if (samples.current.length < 3) return
    const average = face.map((_, i) => samples.current.reduce((sum, s) => sum + s[i], 0) / 3)
    const error = await saveFace(memberId, average)
    setMsg(error || 'Rostro guardado.')
    setOpen(false)
  }

  return (
    <section className="card flex flex-col items-start gap-3">
      <h2 className="font-semibold text-slate-900">Reconocimiento facial</h2>
      <p className="text-sm text-slate-500">{enrolled ? 'Rostro registrado.' : 'Sin rostro registrado.'}</p>
      <label className="flex gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        El miembro autoriza guardar los datos de su rostro para controlar su ingreso.
      </label>
      <div className="flex gap-2">
        <button type="button" disabled={!consent} className="btn-primary"
          onClick={() => { samples.current = []; setMsg(''); setOpen(!open) }}>
          {open ? 'Cancelar' : enrolled ? 'Volver a capturar' : 'Capturar rostro'}
        </button>
        {enrolled && (
          <button type="button" className="btn-ghost" onClick={async () => setMsg((await deleteFace(memberId)) || 'Rostro borrado.')}>
            Borrar rostro
          </button>
        )}
      </div>
      {open && <Camera onFrame={onFrame} />}
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
    </section>
  )
}