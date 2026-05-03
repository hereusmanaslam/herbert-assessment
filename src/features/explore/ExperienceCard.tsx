"use client";

import Image from "next/image";
import Link from "next/link";

import type { Experience } from "@/types/experience";

type Props = { experience: Experience };

function splitAddressLine(line: string): { line1: string; line2: string | null } {
  const parts = line.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return { line1: line, line2: null };
  if (parts.length === 1) return { line1: parts[0], line2: null };
  if (parts.length === 2) return { line1: parts[0], line2: parts[1] };
  const line2 = parts.slice(-2).join(", ");
  const line1 = parts.slice(0, -2).join(", ");
  return { line1, line2 };
}

export function ExperienceCard({ experience }: Props) {
  const amenities = experience.tags.join(" · ");
  const { line1, line2 } = splitAddressLine(experience.addressLine);

  return (
    <article className="group rounded-2xl border border-black/[0.04] bg-[var(--card)] transition hover:border-zinc-300/90 hover:shadow-[0_8px_24px_-8px_rgba(15,23,42,0.12)] dark:border-white/[0.06] dark:hover:border-zinc-600">
      <Link href={`/explore/${experience.slug}`} className="block p-4 sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--muted)]">
          {experience.categoryLabel}
        </p>
        <h3 className="mt-1.5 text-base font-bold leading-snug tracking-tight text-[var(--foreground)] group-hover:text-[var(--accent)]">
          {experience.title}
        </h3>
        <div className="mt-2 space-y-0.5 text-sm leading-relaxed text-[var(--muted)]">
          <p>{line1}</p>
          {line2 ? <p>{line2}</p> : null}
        </div>
        {experience.imageUrl ? (
          <div className="relative mt-3 aspect-[16/9] w-full max-w-full overflow-hidden rounded-xl bg-[var(--surface-muted)]">
            <Image
              src={experience.imageUrl}
              alt={`${experience.title} — facility photo`}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, 520px"
            />
          </div>
        ) : null}
        {amenities ? (
          <p className="mt-3 text-xs leading-relaxed text-[var(--muted)]">{amenities}</p>
        ) : null}
      </Link>
    </article>
  );
}
