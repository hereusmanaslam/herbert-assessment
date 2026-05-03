export function MapSkeleton() {
  return (
    <div
      className="flex h-full min-h-[280px] animate-pulse items-center justify-center rounded-none border-0 border-t border-[var(--border)] bg-[var(--card)] text-sm text-[var(--muted)] md:min-h-0 md:rounded-br-3xl md:rounded-tr-3xl md:border-l md:border-t-0"
      aria-hidden
    >
      Loading map…
    </div>
  );
}
