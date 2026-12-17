'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { submitReceipt } from './actions'

const MAX = 5 * 1024 * 1024
const TYPES: Record<string, string> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf',
}

export default function ReceiptUpload({ requestId, userId }: { requestId: string; userId: string }) {
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setMsg('')
    const form = new FormData(e.currentTarget)
    const file = form.get('file') as File | null
    const reference = String(form.get('reference') ?? '').trim()

    if (!file || file.size === 0) return setMsg('Selecciona la foto o PDF de tu boleta')
    if (!TYPES[file.type]) return setMsg('Formato no válido: usa JPG, PNG, WEBP o PDF')
    if (file.size > MAX) return setMsg('El archivo pesa más de 5 MB')

    setBusy(true)
    const path = `${userId}/${crypto.randomUUID()}.${TYPES[file.type]}`
    const { error } = await createClient().storage.from('payment-receipts').upload(path, file, { contentType: file.type })
    if (error) {
      setBusy(false)
      return setMsg('No se pudo subir el archivo. Intenta de nuevo.')
    }
    const err = await submitReceipt(requestId, path, reference)
    setBusy(false)
    if (err) setMsg(err)
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <input name="file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required />
      <input name="reference" placeholder="No. de boleta o referencia (opcional)" className="rounded border p-2" />
      {msg && <p className="text-red-600">{msg}</p>}
      <button disabled={busy} className="rounded bg-orange-500 p-3 font-semibold text-white disabled:opacity-50">
        {busy ? 'Enviando...' : 'Enviar boleta'}
      </button>
    </form>
  )
}