export default function Loading() {
  return (
    <div className="flex animate-pulse flex-col gap-4">
      <div className="h-8 w-48 rounded-lg bg-zinc-800" />
      <div className="h-4 w-72 rounded bg-zinc-800/70" />
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="h-24 rounded-xl bg-zinc-900" />
        <div className="h-24 rounded-xl bg-zinc-900" />
        <div className="h-24 rounded-xl bg-zinc-900" />
        <div className="h-24 rounded-xl bg-zinc-900" />
      </div>
      <div className="h-56 rounded-xl bg-zinc-900" />
    </div>
  )
}