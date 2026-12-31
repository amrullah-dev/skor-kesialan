"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { MIN_PARAGRAPH, getPosition, paragraphId } from "@/lib/reading-position";

type ChapterRef = { slug: string; number: number; paragraphs: number };

function subscribe(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}

function useSavedPosition(slug: string | null): number | null {
  return useSyncExternalStore(
    subscribe,
    () => {
      const position = slug === null ? null : getPosition(slug);
      return position !== null && position >= MIN_PARAGRAPH ? position : null;
    },
    () => null,
  );
}

/** Tombol utama beranda: mulai dari bab pertama, atau lanjut ke bab terjauh yang belum selesai. */
export function StartReading({ chapters }: { chapters: readonly ChapterRef[] }) {
  const [first] = chapters;
  const currentSlug = useSyncExternalStore(
    subscribe,
    () =>
      chapters.findLast(({ slug }) => (getPosition(slug) ?? 0) >= MIN_PARAGRAPH)?.slug ?? null,
    () => null,
  );
  const position = useSavedPosition(currentSlug);
  const current = chapters.find(({ slug }) => slug === currentSlug);

  return current && position !== null ? (
    <Link href={`/bab/${current.slug}#${paragraphId(position)}`} className="button">
      Lanjut baca Bab {current.number}
    </Link>
  ) : (
    <Link href={`/bab/${first.slug}`} className="button">
      Baca Bab {first.number}
    </Link>
  );
}

export function ReadProgress({ slug, paragraphs }: Omit<ChapterRef, "number">) {
  const position = useSavedPosition(slug);
  if (position === null) return null;
  const percent = Math.min(99, Math.round((position / paragraphs) * 100));
  return (
    <span className="mt-3 flex items-center gap-3 text-base">
      <span className="h-1.5 w-28 overflow-hidden rounded-full bg-rule" aria-hidden="true">
        <span className="block h-full rounded-full bg-gum" style={{ width: `${percent}%` }} />
      </span>
      Sudah {percent}%
    </span>
  );
}
