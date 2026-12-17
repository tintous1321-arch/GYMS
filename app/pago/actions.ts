'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function submitReceipt(requestId: string, path: string, reference: string) {
  const supabase = await createClient()
  const { error } = await supabase.rpc('submit_receipt', {
    p_request: requestId,
    p_path: path,
    p_reference: reference || null,
  })
  if (error) {
    console.error('submit_receipt:', error.code, error.message)
    return 'No se pudo enviar la boleta. Intenta de nuevo.'
  }
  revalidatePath('/pago')
  return ''
}