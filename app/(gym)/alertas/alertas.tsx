import { createClient } from '@/lib/supabase/server'
import Campana from './campana'

const KIND: Record<string, string> = {
  name: 'Nombre', photo: 'Foto', face: 'Rostro', fingerprint: 'Huella',
  remove_face: 'Quitar rostro', remove_fingerprint: 'Quitar huella',
}

// Datos de la campana (solo se muestra al dueño)
export default async function Alertas({ tenantId }: { tenantId: string }) {
  const supabase = await createClient()
  const [recientes, sinVer, cambios] = await Promise.all([
    // primero los que no se han visto, luego el historial
    supabase.from('owner_alerts').select('id, message, created_at, seen_at')
      .eq('tenant_id', tenantId).order('seen_at', { ascending: false, nullsFirst: true })
      .order('created_at', { ascending: false }).limit(30),
    supabase.from('owner_alerts').select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenantId).is('seen_at', null),
    supabase.from('change_requests').select('id, kind, reason, new_name, members(full_name)')
      .eq('tenant_id', tenantId).eq('status', 'pending').order('requested_at'),
  ])
  const error = recientes.error ?? sinVer.error ?? cambios.error
  if (error) console.error('alertas:', error.message)

  return (
    <Campana
      avisos={recientes.data ?? []}
      sinVer={sinVer.count ?? 0}
      cambios={(cambios.data ?? []).map((r) => {
        const m = Array.isArray(r.members) ? r.members[0] : r.members
        return { id: r.id, miembro: m?.full_name ?? 'Miembro', tipo: KIND[r.kind] ?? r.kind, nuevo: r.new_name, motivo: r.reason }
      })}
    />
  )
}