import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getCachedExperienceBySlug } from "@/data/cached-experience";
import { MOCK_EXPERIENCES } from "@/lib/mock-experiences";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ preview?: string }>;
};

export const generateMetadata = async ({
  params,
  searchParams,
}: PageProps): Promise<Metadata> => {
  const { slug } = await params;
  const sp = (await searchParams) ?? {};
  const isPreview = sp.preview === "1";
  const version = isPreview ? "draft" : "published";
  const exp = await getCachedExperienceBySlug(slug, version);
  const fallback = MOCK_EXPERIENCES.find((e) => e.slug === slug);
  const title = exp?.title ?? fallback?.title ?? "Experience";
  return { title: `${title} · Sydney Sports` };
};

const ExperienceDetailPage = async ({ params, searchParams }: PageProps) => {
  const { slug } = await params;
  const sp = (await searchParams) ?? {};
  const isPreview = sp.preview === "1";
  const version = isPreview ? "draft" : "published";

  let exp = await getCachedExperienceBySlug(slug, version);
  if (!exp) exp = MOCK_EXPERIENCES.find((e) => e.slug === slug) ?? null;
  if (!exp) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 md:px-6">
      <Link
        href="/explore"
        className="text-sm font-medium text-[var(--accent)] underline-offset-4 hover:underline"
      >
        ← Back to explore
      </Link>
      {isPreview ? (
        <p className="mt-4 rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-50">
          Draft preview
        </p>
      ) : null}
      <header className="mt-6">
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          {exp.categoryLabel}
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[var(--foreground)]">
          {exp.title}
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">{exp.addressLine}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {exp.tags.map((t) => (
            <span
              key={t}
              className="rounded-full bg-[var(--accent)]/15 px-3 py-1 text-xs font-medium text-[var(--foreground)]"
            >
              {t}
            </span>
          ))}
        </div>
      </header>
      {exp.imageUrl ? (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl bg-[var(--surface-muted)]">
          <Image
            src={exp.imageUrl}
            alt={exp.title}
            fill
            className="object-cover"
            sizes="(max-width:768px) 100vw, 720px"
            priority
          />
        </div>
      ) : null}
      <div className="prose prose-slate mt-8 max-w-none dark:prose-invert">
        {(exp.description || "No description yet.").split(/\n\n+/).map((para, i) => (
          <p key={i} className="mb-4 text-[var(--foreground)]">
            {para}
          </p>
        ))}
      </div>
      <p className="mt-6 font-mono text-xs text-[var(--muted)]">
        {exp.lat.toFixed(5)}, {exp.lng.toFixed(5)}
      </p>
      {exp.externalUrl ? (
        <a
          href={exp.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          Visit website
        </a>
      ) : null}
    </article>
  );
};

export { ExperienceDetailPage as default };
