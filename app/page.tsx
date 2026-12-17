import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { logout } from './login/actions'
import { isSuperadmin } from '@/lib/auth/superadmin'
export default async function HomePage() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) redirect('/login')
     if (await isSuperadmin()) redirect('/admin') 

  return (
    <main className="flex flex-col items-start gap-4 p-6">
      <p>Sesión iniciada como {data.claims.email}</p>
      <form action={logout}>
        <button className="rounded border px-4 py-2">Cerrar sesión</button>
      </form>
    </main>
  )
}