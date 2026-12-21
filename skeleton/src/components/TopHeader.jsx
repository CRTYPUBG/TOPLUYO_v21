import { Phone, Video, Pin, UserPlus, Search } from 'lucide-react'

function HeaderGroup({ shape = 'dot', bar = 'w-20' }) {
  return (
    <div className="flex items-center gap-2">
      {shape === 'square' ? (
        <span className="sk-block size-4 rounded" />
      ) : (
        <span className="sk-dot size-3" />
      )}
      <span className={`sk-bar ${bar}`} />
    </div>
  )
}

export default function TopHeader() {
  return (
    <header className="flex h-14 shrink-0 items-center gap-6 border-b border-[var(--line)] bg-[var(--surface)] px-4">
      <div className="flex items-center gap-5">
        <HeaderGroup shape="dot" bar="w-16" />
        <HeaderGroup shape="square" bar="w-24" />
        <HeaderGroup shape="dot" bar="w-20" />
      </div>

      <div className="ml-auto flex items-center gap-4">
        <Phone className="size-5 text-zinc-300" />
        <Video className="size-5 text-zinc-300" />
        <Pin className="size-5 text-zinc-300" />
        <UserPlus className="size-5 text-zinc-300" />
        <span className="sk-dot size-5" />
        <div className="flex h-9 w-56 items-center justify-end rounded-lg bg-[var(--surface-2)] px-3">
          <Search className="size-4 text-zinc-400" />
        </div>
      </div>
    </header>
  )
}
