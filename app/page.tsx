import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { homePath } from '@/lib/auth/home'
import { PLANS, SITE, money } from '@/lib/site'

export default async function LandingPage() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (data?.claims) redirect(await homePath())

  const wa = `https://wa.me/${SITE.whatsapp}`

  return (
    <div className="flex min-h-screen flex-col bg-white text-gray-900">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <span className="text-xl font-extrabold tracking-tight">{SITE.name}</span>
        <nav className="flex items-center gap-5 text-sm font-medium">
          <a href="#planes" className="hidden sm:block hover:underline">Planes</a>
          <a href="#contacto" className="hidden sm:block hover:underline">Contacto</a>
          <Link href="/login" className="rounded-lg border px-4 py-2 hover:bg-gray-50">Iniciar sesión</Link>
        </nav>
      </header>

      <section className="bg-gray-950 text-white">
        <div className="mx-auto max-w-6xl px-6 py-24 text-center">
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">
            Tu gimnasio, bajo control desde el primer día
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-300">{SITE.tagline}</p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link href="/registro" className="rounded-lg bg-orange-500 px-7 py-3 font-semibold text-white hover:bg-orange-600">
              Empezar ahora
            </Link>
            <a href="#planes" className="rounded-lg border border-gray-600 px-7 py-3 font-semibold hover:bg-gray-900">
              Ver planes
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 py-20">
        <div className="grid gap-8 sm:grid-cols-3">
          {[
            ['Entrada con QR, huella o rostro', 'Cada miembro entra en segundos y el sistema valida su membresía al instante.'],
            ['Cobros y caja sin enredos', 'Registra pagos, abre y cierra caja y sabe cuánto entró cada día.'],
            ['Cada gimnasio con sus datos', 'Información separada y protegida: solo tu equipo ve lo tuyo.'],
          ].map(([t, d]) => (
            <div key={t} className="rounded-xl border p-6">
              <h3 className="text-lg font-bold">{t}</h3>
              <p className="mt-2 text-gray-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="planes" className="bg-gray-50">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <h2 className="text-center text-3xl font-extrabold">Planes</h2>
          <p className="mt-2 text-center text-gray-600">Pago mensual por transferencia. Sin contratos largos.</p>
          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            {PLANS.map((p) => (
              <div key={p.id} className={`flex flex-col rounded-2xl border bg-white p-8 ${p.highlight ? 'border-orange-500 ring-2 ring-orange-500' : ''}`}>
                <h3 className="text-xl font-bold">{p.name}</h3>
                <p className="text-gray-600">{p.description}</p>
                <p className="mt-6 text-4xl font-extrabold">{money(p.price)}<span className="text-base font-normal text-gray-500"> /mes</span></p>
                <ul className="mt-6 flex flex-1 flex-col gap-2">
                  {p.features.map((f) => <li key={f}>✓ {f}</li>)}
                </ul>
                <Link href={`/registro?plan=${p.id}`}
                  className={`mt-8 rounded-lg px-5 py-3 text-center font-semibold ${p.highlight ? 'bg-orange-500 text-white hover:bg-orange-600' : 'border hover:bg-gray-50'}`}>
                  Elegir {p.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-4xl px-6 py-20">
        <h2 className="text-center text-3xl font-extrabold">Cómo empezar</h2>
        <ol className="mt-10 grid gap-6 sm:grid-cols-3">
          {['Crea tu cuenta y elige tu plan.', 'Paga por transferencia y sube tu boleta.', 'Revisamos tu pago y activamos tu gimnasio.'].map((t, i) => (
            <li key={t} className="rounded-xl border p-6">
              <span className="text-3xl font-extrabold text-orange-500">{i + 1}</span>
              <p className="mt-2">{t}</p>
            </li>
          ))}
        </ol>
      </section>

      <footer id="contacto" className="mt-auto bg-gray-950 text-gray-300">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-10">
          <div>
            <p className="font-bold text-white">{SITE.name}</p>
            <p className="text-sm">¿Dudas? Escríbenos.</p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm">
            <a href={wa} className="hover:text-white">WhatsApp</a>
            <a href={`mailto:${SITE.email}`} className="hover:text-white">{SITE.email}</a>
          </div>
        </div>
      </footer>
    </div>
  )
}