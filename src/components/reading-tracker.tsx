"use client";

import { useEffect, useRef, useState } from "react";
import { getPosition, paragraphId, savePosition } from "@/lib/reading-position";

const HEADER_OFFSET = 80;
/** Sebelum paragraf ini pembaca dianggap baru membuka bab, bukan sudah lanjut membaca. */
const MIN_PARAGRAPH = 8;

/** Garis permen karet di bawah header: melar sesuai kemajuan baca, sekaligus menyimpan posisi. */
export function ReadingTracker({ slug }: { slug: string }) {
  const gumRef = useRef<HTMLDivElement>(null);
  const offerOpenRef = useRef(false);
  const [resumeAt, setResumeAt] = useState<number | null>(null);

  const closeOffer = () => {
    offerOpenRef.current = false;
    setResumeAt(null);
  };

  useEffect(() => {
    const article = document.getElementById("naskah");
    if (!article) return;
    const paragraphs = Array.from(article.querySelectorAll<HTMLElement>("[data-p]"));
    let frame = 0;

    const measure = (persist: boolean) => {
      const rect = article.getBoundingClientRect();
      const distance = rect.height - window.innerHeight + HEADER_OFFSET;
      const progress = Math.min(1, Math.max(0, (HEADER_OFFSET - rect.top) / Math.max(1, distance)));
      gumRef.current?.style.setProperty("--progress", String(progress));
      if (!persist) return;
      const current = paragraphs.find((p) => p.getBoundingClientRect().bottom > HEADER_OFFSET);
      const index = progress >= 1 || !current ? null : Number(current.dataset.p);
      if (offerOpenRef.current) {
        // Jangan timpa posisi lama selama tawaran "lanjut" masih terbuka di awal bab.
        if (index !== null && index < MIN_PARAGRAPH) return;
        offerOpenRef.current = false;
        setResumeAt(null);
      }
      savePosition(slug, index);
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => measure(true));
    };

    const saved = getPosition(slug);
    frame = requestAnimationFrame(() => {
      measure(false);
      if (window.location.hash || saved === null || saved < MIN_PARAGRAPH) return;
      offerOpenRef.current = true;
      setResumeAt(saved);
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [slug]);

  return (
    <>
      <div ref={gumRef} className="gum" aria-hidden="true" />
      {resumeAt !== null && (
        <div className="fixed inset-x-4 bottom-4 z-20 mx-auto flex max-w-sm items-center justify-between gap-2 rounded-lg bg-leather p-2 pl-4 text-paper">
          <a
            href={`#${paragraphId(resumeAt)}`}
            className="flex min-h-11 flex-1 items-center font-semibold underline underline-offset-4"
            onClick={closeOffer}
          >
            Lanjut dari terakhir dibaca
          </a>
          <button
            type="button"
            className="min-h-11 cursor-pointer px-3"
            onClick={closeOffer}
          >
            Tutup
          </button>
        </div>
      )}
    </>
  );
}
