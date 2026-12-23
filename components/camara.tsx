'use client'

import { useEffect, useRef, useState } from 'react'

// Muestra la cámara y llama a onFrame una y otra vez
export default function Camera({ onFrame }: { onFrame: (video: HTMLVideoElement) => Promise<void> }) {
  const video = useRef<HTMLVideoElement>(null)
  const frame = useRef(onFrame)
  const [error, setError] = useState('')

  useEffect(() => { frame.current = onFrame })

  useEffect(() => {
    let stopped = false
    let stream: MediaStream | undefined
    let timer: ReturnType<typeof setTimeout>

    async function loop() {
      if (stopped) return
      try {
        if (video.current && video.current.readyState >= 2) await frame.current(video.current)
      } catch (e) {
        console.error(e)
        setError('No se pudo leer la imagen. Revisa tu conexión y vuelve a abrir la cámara.')
        return
      }
      timer = setTimeout(loop, 400)
    }

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        if (stopped) return stream.getTracks().forEach((t) => t.stop())
        video.current!.srcObject = stream
        await video.current!.play()
        loop()
      } catch {
        setError('No se pudo abrir la cámara. Permite el acceso en el navegador.')
      }
    }
    start()

    return () => {
      stopped = true
      clearTimeout(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  return (
    <div>
      <video ref={video} muted playsInline className="w-full max-w-md rounded-xl bg-black" />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  )
}