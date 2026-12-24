export function Loading({ label }: { label: string }) {
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">{label}</span>
      <div aria-hidden className="h-36 rounded-xl bg-line/60 motion-safe:animate-pulse" />
      <div aria-hidden className="h-16 rounded-xl bg-line/60 motion-safe:animate-pulse" />
      <div aria-hidden className="h-16 rounded-xl bg-line/60 motion-safe:animate-pulse" />
    </div>
  );
}

export function ErrorNote({ message, onRetry, busy }: { message: string; onRetry?: () => void; busy?: boolean }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-danger-tint p-4 text-danger">
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry} disabled={busy}>
          {busy ? "Retrying…" : "Retry"}
        </button>
      )}
    </div>
  );
}

export function FallbackNote() {
  return <span className="tag">Shown in English</span>;
}
