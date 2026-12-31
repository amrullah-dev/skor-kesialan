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
      const { slug, number, title } = chapter;
      const scenes = await readScenes(chapter);
      return {
        slug,
        number,
        title,
        opening: openingLine(scenes),
        minutes: readingMinutes(scenes),
        paragraphs: countParagraphs(scenes),
      };
    }),
  );

  return (
    <main>
        {/* Di layar sempit pemandangan ada di atas judul. Di layar lebar judul berdiri di langitnya. */}
        <section className="hero">
          <div className="landscape">
            <MeetingScene />
          </div>
          <div className="hero-text">
            <h1 className="title-hand">
              Skor <br />
              Kesialan
            </h1>
            <p className="mt-4 max-w-[38ch] text-lg leading-relaxed xl:mt-6 xl:max-w-[24.5rem]">
              Yuka yakin jodoh datang lewat tabrakan di koridor. Setelah dua minggu cuma
              ngeliatin, dia nyamperin cewek di bawah pohon ketapang. Ternyata selama ini cewek
              itu nyatet semua kesialannya.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 xl:mt-8">
              <StartReading
                chapters={chapters.map(({ slug, number, paragraphs }) => ({ slug, number, paragraphs }))}
              />
              <a className="link hero-link" href="#daftar-bab">
                Daftar bab
              </a>
            </div>
          </div>
          <div className="hero-theme">
            <ThemeToggle />
          </div>
        </section>

        <section className="mx-auto max-w-[69rem] px-5 py-16 sm:px-10 lg:py-24" aria-labelledby="daftar-bab">
          <h2 id="daftar-bab" className="heading scroll-mt-8 text-4xl">
            Daftar bab
          </h2>
          <ol className="mt-6 lg:mt-8">
            {chapters.map((chapter) => (
              <li key={chapter.slug} className="border-t border-rule">
                <Link href={`/bab/${chapter.slug}`} className="chapter-row">
                  <span className="chapter-number">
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
                  <span className="text-muted max-sm:col-start-2">{chapter.minutes} menit baca</span>
                </Link>
              </li>
            ))}
          </ol>
          <p className="border-t border-rule pt-6 text-muted">Bab berikutnya masih ditulis.</p>
        </section>

        <section className="bg-meadow px-5 py-16 sm:px-10 lg:py-24" aria-labelledby="buku-nara">
          <div className="mx-auto grid max-w-[64rem] items-center gap-10 lg:grid-cols-[1fr_2fr] lg:gap-14">
            <div className="flex items-center gap-5 lg:flex-col lg:items-start lg:gap-7">
              <Portrait
                src={naraPonytail}
                alt="Nara berkuncir dengan wajah datar"
                className="size-28 sm:size-36 lg:size-52"
              />
              <div>
                <h2 id="buku-nara" className="font-hand text-3xl font-bold leading-tight lg:text-4xl">
                  Buku cokelat Nara
                </h2>
                <p className="mt-2 text-lg">Isinya bukan puisi. Isinya Yuka.</p>
              </div>
            </div>
            <div className="notebook">
              <ScoreLog />
            </div>
          </div>
        </section>
    </main>
  );
}
