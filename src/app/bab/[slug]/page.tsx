import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackIcon } from "@/components/icons";
import { ReaderSettings } from "@/components/reader-controls";
import { ReadingTracker } from "@/components/reading-tracker";
import {
  chapterTone,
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
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-2 py-1.5 sm:px-5">
          <Link
            href="/#daftar-bab"
            className="flex min-h-11 min-w-0 items-center gap-1 rounded-full pl-1 pr-4 hover:bg-ink/10"
          >
            <BackIcon />
            <span className="sr-only">Kembali ke daftar bab. </span>
            <span className="truncate font-semibold">
              Bab {chapter.number}
              <span className="font-normal max-sm:hidden">: {chapter.title}</span>
            </span>
          </Link>
          <ReaderSettings />
        </div>
        <ReadingTracker slug={chapter.slug} />
      </header>

      <main className="pb-16">
        <div className={`${chapterTone(chapter)} px-5 py-12 sm:py-20`}>
          <div className="mx-auto max-w-[36rem]">
            <h1 className="heading text-[2.75rem] sm:text-6xl">{chapter.title}</h1>
            <p className="mt-4 text-lg">
              Bab {chapter.number}, sekitar {readingMinutes(scenes)} menit baca
            </p>
          </div>
        </div>

        <article id="naskah" className="prose-novel mx-auto max-w-[38rem] px-5 pt-12 sm:pt-16">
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

        <nav aria-label="Navigasi bab" className="mx-auto mt-16 max-w-[44rem] px-3 sm:px-5">
          {next ? (
            <Link
              href={`/bab/${next.slug}`}
              className={`panel next-chapter block p-6 sm:p-8 ${chapterTone(next)}`}
            >
              <span className="text-lg">Lanjut ke Bab {next.number}</span>
              <span className="heading mt-2 block text-3xl sm:text-4xl">{next.title}</span>
            </Link>
          ) : (
            <p className="panel border-dashed p-6 text-lg text-muted sm:p-8">
              Bab {chapter.number + 1} masih ditulis.
            </p>
          )}
          <div className="mt-4 flex flex-wrap justify-between gap-x-6 px-1">
            {previous && (
              <Link className="link" href={`/bab/${previous.slug}`}>
                Bab {previous.number}: {previous.title}
              </Link>
            )}
            <Link className="link" href="/#daftar-bab">
              Daftar bab
            </Link>
          </div>
        </nav>
      </main>
    </>
  );
}
