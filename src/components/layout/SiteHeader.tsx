"use client";

import clsx from "clsx";
import { useAtom } from "jotai";
import Link from "next/link";
import { useEffect } from "react";

import { themeAtom, type ThemeMode } from "@/atoms/explore";

export function SiteHeader() {
  const [theme, setTheme] = useAtom(themeAtom);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const cycle = () => {
    setTheme((t: ThemeMode) => (t === "light" ? "dark" : "light"));
  };

  return (
    <header className="sticky top-0 z-20 border-b border-black/[0.06] bg-[var(--surface)]/90 backdrop-blur dark:border-white/[0.08]">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 md:px-6">
        <div>
          <Link
            href="/explore"
            className="text-lg font-bold tracking-tight text-[var(--foreground)]"
          >
            Sydney Sports Facility Explorer
          </Link>
          <p className="hidden text-xs text-[var(--muted)] sm:block">
            Map + Storyblok experiences (pan, search, filter in sync)
          </p>
        </div>
        <nav className="flex items-center gap-3">
          <button
            type="button"
            onClick={cycle}
            className={clsx(
              "rounded-lg border px-3 py-1.5 text-sm font-medium transition cursor-pointer",
              "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--foreground)] hover:border-teal-500/40"
            )}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
          >
            {theme === "light" ? "Dark Mode" : "Light Mode"}
          </button>
        </nav>
      </div>
    </header>
  );
}
