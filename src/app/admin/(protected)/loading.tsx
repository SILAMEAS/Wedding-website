/**
 * Instant feedback while an admin page renders on the server. Next.js prefetches
 * this fallback, so clicking a nav link swaps to it immediately (the sidebar
 * stays) instead of looking frozen until the database queries finish.
 */
export default function AdminLoading() {
  return (
    <div role="status" aria-busy="true" className="animate-pulse space-y-6">
      <span className="sr-only">Loading…</span>
      <div className="space-y-2">
        <div className="h-8 w-56 rounded-md bg-muted" />
        <div className="h-4 w-80 max-w-full rounded-md bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-24 rounded-xl bg-muted" />
        ))}
      </div>
      <div className="space-y-3 rounded-xl border border-border p-4">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-6 rounded-md bg-muted" />
        ))}
      </div>
    </div>
  );
}
