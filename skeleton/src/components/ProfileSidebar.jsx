import { X, MoreHorizontal, ChevronRight } from 'lucide-react'

function MiniAvatars({ count = 3, border = 'border-[var(--surface)]' }) {
  return (
    <div className="flex">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className={`sk-dot size-4 border-2 ${border} ${i === 0 ? '' : '-ml-1.5'}`}
        />
      ))}
    </div>
  )
}

export default function ProfileSidebar() {
  return (
    <aside className="flex w-[21%] min-w-[260px] max-w-[340px] shrink-0 flex-col gap-4 overflow-hidden border-l border-[var(--line)] bg-[var(--surface)] p-4">
      {/* Banner + avatar */}
      <div className="relative">
        <div className="relative h-24 rounded-xl bg-[var(--accent)]">
          <div className="absolute right-2 top-2 flex gap-2">
            <span className="flex size-7 items-center justify-center rounded-full bg-black/30 text-zinc-200">
              <X className="size-4" />
            </span>
            <span className="flex size-7 items-center justify-center rounded-full bg-black/30 text-zinc-200">
              <MoreHorizontal className="size-4" />
            </span>
          </div>
          {/* Banner sınırına denk gelen durum balonu */}
          <div className="absolute -bottom-3 left-[6.5rem] flex items-center gap-2 rounded-full bg-[var(--surface-2)] px-3 py-1">
            <span className="sk-dot size-2 bg-[var(--accent)]" />
            <span className="sk-bar w-16" />
          </div>
        </div>

        <div className="relative -mt-8 flex items-end gap-2 px-3">
          <div className="relative">
            <span className="sk-dot block size-20 ring-4 ring-[var(--surface)]" />
            <span className="absolute -bottom-1 -right-1 size-5 rounded-full border-2 border-[var(--surface)] bg-[var(--surface-2)]" />
          </div>
        </div>
      </div>

      {/* Profil bilgileri */}
      <div className="flex flex-col gap-2 px-1">
        <span className="sk-bar h-3 w-32" />
        <span className="sk-bar w-20" />
        <div className="flex items-center gap-2 pt-1">
          <MiniAvatars />
          <span className="h-px flex-1 bg-[var(--line)]" />
        </div>
      </div>

      {/* 3 satırlık liste */}
      <div className="flex flex-col gap-3 px-1">
        {['w-40', 'w-32', 'w-24'].map((w, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="sk-block size-4 rounded" />
            <span className={`sk-bar ${w}`} />
          </div>
        ))}
      </div>

      {/* 2 sade satır */}
      <div className="flex flex-col gap-2 px-1">
        <span className="sk-bar w-full" />
        <span className="sk-bar w-3/4" />
      </div>

      {/* Aktivite / medya */}
      <div className="mt-1 flex flex-col gap-3">
        <div className="flex items-center justify-between rounded-lg bg-[var(--surface-2)] px-3 py-3">
          <span className="sk-bar w-20" />
          <span className="sk-block size-4 rounded" />
        </div>

        <div className="rounded-lg bg-[var(--surface-2)] p-3">
          <div className="flex h-24 items-center justify-center rounded-md bg-[var(--surface-3)]">
            <span className="sk-block size-8 rounded-md" />
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span className="sk-dot size-2" />
            <ChevronRight className="size-3 text-zinc-500" />
            <span className="sk-bar w-12" />
            <div className="ml-auto">
              <MiniAvatars border="border-[var(--surface-2)]" />
            </div>
          </div>
          <div className="mt-3 h-2 w-full rounded-full bg-[var(--skeleton)]/60" />
        </div>
      </div>

      <div className="mt-auto h-8 rounded-lg bg-[var(--surface-2)]" />
    </aside>
  )
}
