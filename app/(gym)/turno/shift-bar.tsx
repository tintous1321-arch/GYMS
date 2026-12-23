import { createClient } from '@/lib/supabase/server'
import { ReceiveForm, HandOver } from './forms'

export default async function ShiftBar({ tenantId }: { tenantId: string }) {
  const supabase = await createClient()
  const { data, error } = await supabase.rpc('my_shift', { p_tenant: tenantId })
  if (error) {
    console.error('my_shift:', error.code, error.message)
    return null
  }
  const s = data as { mine: boolean; holder: string | null; expected: number | null }
  if (s.mine) return <HandOver />
  return <ReceiveForm expected={s.expected === null ? null : Number(s.expected)} holder={s.holder} />
}