import Link from "next/link";
import naraPonytail from "@/assets/nara-ponytail.webp";
import { MeetingScene } from "@/components/meeting-scene";
import { Portrait } from "@/components/portrait";
import { ThemeToggle } from "@/components/reader-controls";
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
    <main className="pb-20">
      <section className="sheet sheet-grid relative overflow-hidden">
        {/* Di layar sempit adegan tampil di atas judul. Di layar lebar menempel ke kanan. */}
        <MeetingScene />
        <div className="relative mx-auto max-w-6xl px-5 pb-14 sm:px-10 xl:static xl:pb-16 xl:pt-24">
          <div className="absolute right-3 top-0 sm:right-8 xl:left-8 xl:right-auto xl:top-2">
            <ThemeToggle />
          </div>
          <div>
            <h1 className="title-hand mt-4 text-[clamp(3.5rem,16vw,6rem)] sm:mt-8 text-leather xl:mt-0">
              Skor{" "}
              <br />
              Kesialan
            </h1>
            <p className="mt-4 max-w-[36ch] text-lg leading-relaxed sm:mt-7 sm:text-xl sm:leading-relaxed">
              Yuka yakin jodoh datang lewat tabrakan di koridor. Setelah dua minggu cuma
              ngeliatin, dia nyamperin cewek di bawah pohon ketapang. Ternyata selama ini
              cewek itu nyatet semua kesialannya.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 xl:mt-8">
              <StartReading
                chapters={chapters.map(({ slug, number, paragraphs }) => ({ slug, number, paragraphs }))}
              />
              <a className="link" href="#daftar-bab">
                Daftar bab
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 sm:px-10">
        <section className="pt-14 lg:pt-20" aria-labelledby="daftar-bab">
          <h2 id="daftar-bab" className="scroll-mt-6 font-hand text-3xl font-bold text-leather">
            Daftar bab
          </h2>
          <ol className="mt-5 border-t border-rule">
            {chapters.map((chapter) => (
              <li key={chapter.slug} className="border-b border-rule">
                <Link href={`/bab/${chapter.slug}`} className="chapter-row">
                  <span className="font-hand text-5xl font-bold leading-none text-leather">
                    <span className="sr-only">Bab </span>
                    {chapter.number}
                  </span>
                  <span className="min-w-0">
                    <span className="chapter-title">{chapter.title}</span>
                    <span className="mt-1.5 block max-w-[52ch] text-lg leading-relaxed">
                      {chapter.opening}
                    </span>
                    <ReadProgress slug={chapter.slug} paragraphs={chapter.paragraphs} />
                  </span>
                  <span className="max-sm:col-start-2">{chapter.minutes} menit baca</span>
                </Link>
              </li>
            ))}
          </ol>
          <p className="mt-5">Bab {chapters.length + 1} masih ditulis.</p>
        </section>

        <section
          className="mt-20 grid gap-x-16 gap-y-8 lg:mt-28 lg:grid-cols-[2fr_5fr]"
          aria-labelledby="buku-nara"
        >
          <div className="flex items-center gap-5 lg:flex-col lg:items-start">
            <Portrait src={naraPonytail} alt="Nara berkuncir dengan wajah datar" size={148} />
            <div>
              <h2 id="buku-nara" className="font-hand text-3xl font-bold text-leather">
                Buku cokelat Nara
              </h2>
              <p className="mt-2 text-lg">Isinya bukan puisi. Isinya Yuka.</p>
            </div>
          </div>
          <ScoreLog />
        </section>
      </div>
    </main>
  );
}
