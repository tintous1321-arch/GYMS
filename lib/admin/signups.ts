import 'server-only'
import { requireSuperadmin } from '@/lib/auth/superadmin'
import { createClient } from '@/lib/supabase/server'

export async function getPendingSignups() {
  await requireSuperadmin()
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('signup_requests')
    .select('id, gym_name, contact_phone, service_plan, months, receipt_path, payment_reference, created_at, is_renewal')
    .eq('status', 'submitted')
    .order('created_at')

  if (error) {
    console.error('getPendingSignups:', error.code, error.message)
    throw new Error('No se pudieron cargar las solicitudes')
  }

  // URL temporal (5 min) para ver la boleta privada
  return Promise.all((data ?? []).map(async (r) => {
    const signed = r.receipt_path
      ? await supabase.storage.from('payment-receipts').createSignedUrl(r.receipt_path, 300)
      : null
    return { ...r, receiptUrl: signed?.data?.signedUrl ?? null }
  }))
}