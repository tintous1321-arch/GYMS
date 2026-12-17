'use client'

import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string
      reset: (id?: string) => void
      remove: (id?: string) => void
    }
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

/**
 * CAPTCHA de Cloudflare. Si no hay NEXT_PUBLIC_TURNSTILE_SITE_KEY no muestra nada,
 * así el formulario sigue funcionando mientras el CAPTCHA no esté activado.
 * Pone el token en un input oculto llamado "captchaToken" dentro del formulario.
 * `resetSignal`: cambia cuando el formulario ya se envió, para pedir un token nuevo
 * (cada token solo sirve una vez).
 */
export default function Turnstile({ resetSignal }: { resetSignal?: unknown }) {
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const widget = useRef<string | undefined>(undefined)
  const first = useRef(true)

  useEffect(() => {
    if (!SITE_KEY || !box.current) return
    let cancelled = false

    const mount = () => {
      if (cancelled || !window.turnstile || !box.current || widget.current) return
      widget.current = window.turnstile.render(box.current, {
        sitekey: SITE_KEY,
        callback: (t: string) => { if (input.current) input.current.value = t },
        'expired-callback': () => { if (input.current) input.current.value = '' },
        'error-callback': () => { if (input.current) input.current.value = '' },
      })
    }

    if (window.turnstile) mount()
    else {
      let s = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`)
      if (!s) {
        s = document.createElement('script')
        s.src = SCRIPT
        s.async = true
        document.head.appendChild(s)
      }
      s.addEventListener('load', mount)
    }

    return () => {
      cancelled = true
      if (widget.current) window.turnstile?.remove(widget.current)
      widget.current = undefined
    }
  }, [])

  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (input.current) input.current.value = ''
    if (widget.current) window.turnstile?.reset(widget.current)
  }, [resetSignal])

  if (!SITE_KEY) return null
  return (
    <>
      <input ref={input} type="hidden" name="captchaToken" />
      <div ref={box} />
    </>
  )
}