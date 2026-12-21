import EmbedCard from './EmbedCard'

export default function ChatFeed() {
  return (
    <main className="relative min-h-0 flex-1 overflow-hidden px-6 py-5">
      {/* Önceki mesajın kesilmiş avatarı */}
      <div className="mb-4 flex items-start gap-3">
        <span className="sk-dot size-10" />
      </div>

      <div className="flex flex-col gap-4">
        <EmbedCard variant="vertical" />
        <EmbedCard variant="wide" />
      </div>

      <div className="my-6 h-px w-full bg-[var(--line)]" />

      {/* Yeni mesaj satırı */}
      <div className="flex items-center gap-3">
        <span className="sk-dot size-10" />
        <div className="flex flex-col gap-2">
          <span className="sk-bar w-28" />
          <span className="sk-bar w-16" />
        </div>
      </div>
    </main>
  )
}
