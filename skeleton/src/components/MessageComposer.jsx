import { Plus, Gift, FileImage, Sticker, Smile, LayoutGrid } from 'lucide-react'

export default function MessageComposer() {
  return (
    <div className="shrink-0 border-t border-[var(--line)] bg-[var(--surface)] px-4 py-3">
      <div className="flex h-12 items-center gap-3 rounded-xl bg-[var(--surface-2)] px-4">
        <Plus className="size-5 text-zinc-400" />
        <span className="sk-bar w-40" />
        <div className="ml-auto flex items-center gap-3 text-zinc-400">
          <Gift className="size-5" />
          <FileImage className="size-5" />
          <Sticker className="size-5" />
          <Smile className="size-5" />
          <LayoutGrid className="size-5" />
        </div>
      </div>
    </div>
  )
}
