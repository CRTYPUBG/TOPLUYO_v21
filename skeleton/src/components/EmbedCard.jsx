function Row({ widths }) {
  return (
    <div className="flex items-center gap-2">
      {widths.map((w, i) => (
        <span key={i} className={`sk-bar ${w}`} />
      ))}
    </div>
  )
}

export default function EmbedCard({ variant = 'vertical' }) {
  if (variant === 'wide') {
    return (
      <div className="flex h-28 w-full max-w-[540px] items-center justify-center rounded-xl border border-white/10 bg-[var(--surface)]/60">
        <span className="sk-bar w-16" />
      </div>
    )
  }

  return (
    <div className="relative w-full max-w-[360px]">
      <div className="overflow-hidden rounded-2xl bg-[var(--surface)]">
        <div className="h-16 bg-[var(--skeleton-strong)]/50" />
        <div className="flex flex-col gap-3 px-4 pb-4 pt-10">
          <Row widths={['w-20', 'w-8']} />
          <Row widths={['w-32']} />
          <Row widths={['w-40']} />
          <Row widths={['w-28', 'w-6']} />
          <Row widths={['w-36']} />
          <div className="mt-2 h-10 w-full rounded-lg bg-[var(--accent)]" />
        </div>
      </div>
      {/* Başlık ve gövdenin birleşimine taşan ikon/avatar */}
      <div className="absolute left-4 top-10 size-16 rounded-2xl border-[5px] border-[var(--bg)] bg-[var(--skeleton)]" />
    </div>
  )
}
