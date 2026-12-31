import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SizeControls, ThemeToggle } from "@/components/reader-controls";
import { ReadingTracker } from "@/components/reading-tracker";
import {
  findChapter,
  publishedChapters,
  readScenes,
  readingMinutes,
} from "@/lib/chapters";
import { paragraphId } from "@/lib/reading-position";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedChapters.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const chapter = findChapter((await params).slug);
  if (!chapter) return {};
  const title = `Bab ${chapter.number}: ${chapter.title}`;
  return { title, openGraph: { title, type: "article" } };
}

export default async function ChapterPage({ params }: Props) {
  const chapter = findChapter((await params).slug);
  if (!chapter) notFound();

  const scenes = await readScenes(chapter);
  const position = publishedChapters.indexOf(chapter);
  const previous = publishedChapters[position - 1];
  const next = publishedChapters[position + 1];

  return (
    <>
      <header className="sticky top-0 z-10 bg-paper">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-3 py-1.5 sm:px-5">
          <Link
            href="/"
            className="flex min-h-11 items-center px-2 font-hand text-lg font-bold text-leather"
          >
            Skor Kesialan
          </Link>
          <div className="flex items-center">
            <SizeControls />
            <ThemeToggle />
          </div>
        </div>
        <ReadingTracker slug={chapter.slug} />
      </header>

      <main className="mx-auto max-w-[38rem] px-5 pb-24">
        <div className="pb-12 pt-14 sm:pt-20">
          <h1 className="title-hand text-5xl text-leather sm:text-6xl">{chapter.title}</h1>
          <p className="mt-4">
            Bab {chapter.number}, sekitar {readingMinutes(scenes)} menit baca
          </p>
        </div>

        <article id="naskah" className="prose-novel">
          {scenes.map((scene) => (
            <section key={scene.paragraphs[0].index}>
              {scene.paragraphs.map((paragraph) => (
                <p
                  key={paragraph.index}
                  id={paragraphId(paragraph.index)}
                  data-p={paragraph.index}
                >
                  {paragraph.spans.map((span, index) =>
                    span.italic ? <em key={index}>{span.text}</em> : span.text,
                  )}
                </p>
              ))}
            </section>
          ))}
        </article>

        <nav aria-label="Navigasi bab" className="mt-20 flex flex-wrap justify-between gap-4">
          {previous && (
            <Link className="link" href={`/bab/${previous.slug}`}>
              Bab {previous.number}: {previous.title}
            </Link>
          )}
          {next ? (
            <Link className="link" href={`/bab/${next.slug}`}>
              Bab {next.number}: {next.title}
            </Link>
          ) : (
            <p>Bab {chapter.number + 1} masih ditulis.</p>
          )}
          <Link className="link" href="/#daftar-bab">
            Daftar bab
          </Link>
        </nav>
      </main>
    </>
  );
}
