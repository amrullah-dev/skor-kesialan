import Image from "next/image";
import Link from "next/link";
import naraPonytail from "@/assets/nara-ponytail.webp";
import { MeetingScene } from "@/components/meeting-scene";
import { MotionToggle, ThemeToggle } from "@/components/reader-controls";
import { ReadProgress, StartReading } from "@/components/reading-progress";
import { ScoreLog } from "@/components/score-log";
import {
  countParagraphs,
  openingLine,
  publishedChapters,
  readScenes,
  readingMinutes,
} from "@/lib/chapters";

export default async function HomePage() {
  const chapters = await Promise.all(
    publishedChapters.map(async (chapter) => {
      const scenes = await readScenes(chapter);
      return {
        slug: chapter.slug,
        number: chapter.number,
        title: chapter.title,
        opening: openingLine(scenes),
        minutes: readingMinutes(scenes),
        paragraphs: countParagraphs(scenes),
      };
    }),
  );

  return (
    <main className="desk">
      <section className="book book-spread book-lit book-opening">
        <div className="leaf leaf-title">
          <h1 className="title-hand text-[clamp(3.5rem,15vw,5.5rem)] text-leather lg:text-[clamp(3.5rem,6.8vw,5.5rem)]">
            Skor <br />
            Kesialan
          </h1>
          <p className="mt-5 max-w-[34ch] text-lg leading-relaxed lg:text-base lg:leading-relaxed xl:text-lg xl:leading-relaxed">
            Yuka yakin jodoh datang lewat tabrakan di koridor. Setelah dua minggu cuma
            ngeliatin, dia nyamperin cewek di bawah pohon ketapang. Ternyata selama ini cewek
            itu nyatet semua kesialannya.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
            <StartReading
              chapters={chapters.map(({ slug, number, paragraphs }) => ({ slug, number, paragraphs }))}
            />
            <a className="link" href="#daftar-bab">
              Daftar bab
            </a>
          </div>
          <div className="absolute right-3 top-3 flex lg:left-1 lg:right-auto lg:flex-col">
            <ThemeToggle />
            <MotionToggle />
          </div>
        </div>
        {/* Di layar sempit adegan tampil di atas judul. */}
        <div className="leaf leaf-art max-lg:order-first">
          <MeetingScene />
        </div>
        <div data-part="cover" className="book-cover" aria-hidden="true">
          <span className="title-hand">
            Skor <br />
            Kesialan
          </span>
        </div>
      </section>

      <section className="book book-spread book-lit" aria-labelledby="buku-nara">
        <div data-part="portrait-frame" className="leaf leaf-portrait">
          <h2 id="buku-nara" className="leaf-heading">
            Buku cokelat Nara
          </h2>
          <p className="mt-3 text-lg">Isinya bukan puisi. Isinya Yuka.</p>
          <Image
            data-part="portrait"
            src={naraPonytail}
            alt="Nara berkuncir dengan wajah datar"
            sizes="(min-width: 1024px) 336px, 176px"
          />
        </div>
        <div className="leaf">
          <ScoreLog />
        </div>
      </section>

      <section className="book" aria-labelledby="daftar-bab">
        <div className="leaf">
          <h2 id="daftar-bab" className="leaf-heading scroll-mt-16 text-center">
            Daftar bab
          </h2>
          <ol className="mx-auto mt-8 max-w-3xl">
            {chapters.map((chapter) => (
              <li key={chapter.slug}>
                <Link href={`/bab/${chapter.slug}`} className="contents-row">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="chapter-title">
                      <span className="sr-only">Bab </span>
                      {chapter.number}. {chapter.title}
                    </span>
                    <span className="contents-leader max-sm:hidden" aria-hidden="true" />
                    <span className="shrink-0">
                      {chapter.minutes} menit<span className="sr-only"> baca</span>
                    </span>
                  </span>
                  <span className="mt-1.5 block max-w-[52ch] text-lg leading-relaxed">
                    {chapter.opening}
                  </span>
                  <ReadProgress slug={chapter.slug} paragraphs={chapter.paragraphs} />
                </Link>
              </li>
            ))}
          </ol>
          <p className="mx-auto max-w-3xl pt-5">Bab {chapters.length + 1} masih ditulis.</p>
        </div>
      </section>
    </main>
  );
}
