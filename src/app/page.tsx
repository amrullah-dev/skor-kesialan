import Image from "next/image";
import Link from "next/link";
import naraPonytail from "@/assets/nara-ponytail.webp";
import { MeetingScene } from "@/components/meeting-scene";
import { ThemeToggle } from "@/components/reader-controls";
import { ReadProgress, StartReading } from "@/components/reading-progress";
import { ScoreLog } from "@/components/score-log";
import {
  chapterTone,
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
        tone: chapterTone(chapter),
        opening: openingLine(scenes),
        minutes: readingMinutes(scenes),
        paragraphs: countParagraphs(scenes),
      };
    }),
  );

  return (
    <div className="min-h-dvh bg-page">
      <main className="comic">
        <div className="panel panel-scene">
          <MeetingScene />
        </div>

        <section className="panel panel-title">
          <h1 className="title-hand">
            Skor <br />
            Kesialan
          </h1>
          <p className="mt-4 max-w-[40ch] text-lg leading-relaxed lg:mt-5">
            Yuka yakin jodoh datang lewat tabrakan di koridor. Setelah dua minggu cuma ngeliatin,
            dia nyamperin cewek di bawah pohon ketapang. Ternyata selama ini cewek itu nyatet
            semua kesialannya.
          </p>
          <div className="mt-6">
            <StartReading
              chapters={chapters.map(({ slug, number, paragraphs }) => ({ slug, number, paragraphs }))}
            />
          </div>
          <div className="absolute right-3 top-3">
            <ThemeToggle />
          </div>
        </section>

        <h2 id="daftar-bab" className="heading scroll-mt-4 px-1 pb-1 pt-8 text-3xl sm:text-4xl">
          Daftar bab
        </h2>
        {chapters.map((chapter) => (
          <Link
            key={chapter.slug}
            href={`/bab/${chapter.slug}`}
            className={`panel chapter-panel ${chapter.tone}`}
          >
            <span className="flex items-start justify-between gap-4">
              <span className="chapter-number">
                <span className="sr-only">Bab </span>
                {chapter.number}
              </span>
              <span>{chapter.minutes} menit baca</span>
            </span>
            <span className="heading mt-5 block text-2xl">{chapter.title}</span>
            <span className="mt-2 block text-lg leading-relaxed">{chapter.opening}</span>
            <ReadProgress slug={chapter.slug} paragraphs={chapter.paragraphs} />
          </Link>
        ))}
        <div className="panel chapter-panel border-dashed text-muted max-sm:min-h-0">
          <p className="chapter-number">{chapters.length + 1}</p>
          <p className="mt-5 text-lg">Masih ditulis.</p>
        </div>

        <h2 id="buku-nara" className="px-1 pb-1 pt-8 font-hand text-3xl font-bold sm:text-4xl">
          Buku cokelat Nara
        </h2>
        <div className="panel panel-nara">
          <p className="self-start p-5 text-xl leading-snug sm:p-6">
            Isinya bukan puisi. <br />
            Isinya Yuka.
          </p>
          <Image
            src={naraPonytail}
            alt="Nara berkuncir dengan wajah datar"
            className="h-auto w-[52%] max-w-[17rem] self-end lg:w-full lg:max-w-none"
          />
        </div>
        <div className="panel notebook">
          <ScoreLog />
        </div>
      </main>
    </div>
  );
}
