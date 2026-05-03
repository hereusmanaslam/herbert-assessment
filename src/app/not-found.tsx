import Link from "next/link";

const NotFoundPage = () => (
  <main className="flex min-h-dvh flex-col items-center justify-center bg-[var(--background)] px-6 text-center">
    <p className="text-sm font-semibold uppercase tracking-widest text-[var(--accent)]">404</p>
    <h1 className="mt-2 text-3xl font-bold text-[var(--foreground)]">Page not found</h1>
    <p className="mt-3 max-w-md text-[var(--muted)]">
      That route does not exist, or the experience may have been unpublished.
    </p>
    <Link
      href="/explore"
      className="mt-8 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
    >
      Open explorer
    </Link>
  </main>
);

export { NotFoundPage as default };
