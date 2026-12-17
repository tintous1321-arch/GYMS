import { getGyms } from '@/lib/admin/gyms'
import { logout } from '../login/actions'

export default async function AdminPage() {
  const gyms = await getGyms()

  return (
    <main className="flex flex-col items-start gap-4 p-6">
      <h1 className="text-2xl font-bold">Gimnasios</h1>

      {gyms.length === 0 ? (
        <p>Todavía no hay gimnasios.</p>
      ) : (
        <ul>
          {gyms.map((gym) => (
            <li key={gym.id}>
              {gym.name} · {gym.service_status} · vence: {gym.service_expires_on ?? 'sin fecha'}
            </li>
          ))}
        </ul>
      )}

      <form action={logout}>
        <button className="rounded border px-4 py-2">Cerrar sesión</button>
      </form>
    </main>
  )
}