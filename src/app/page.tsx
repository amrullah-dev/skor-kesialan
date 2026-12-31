import Link from "next/link";
import naraPonytail from "@/assets/nara-ponytail.webp";
import { MeetingScene } from "@/components/meeting-scene";
import { Portrait } from "@/components/portrait";
import { ThemeToggle } from "@/components/reader-controls";
import { ScoreLog } from "@/components/score-log";
import { publishedChapters, readScenes, readingMinutes } from "@/lib/chapters";

export default async function HomePage() {
  const chapters = await Promise.all(
    publishedChapters.map(async (chapter) => ({
      ...chapter,
      minutes: readingMinutes(await readScenes(chapter)),
    })),
  );
  const [first] = chapters;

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
            <h1 className="title-hand mt-8 text-[clamp(3.75rem,17vw,6rem)] text-leather xl:mt-0">
              Skor{" "}
              <br />
              Kesialan
            </h1>
            <p className="mt-7 max-w-[36ch] text-xl leading-relaxed">
              Yuka yakin jodoh datang lewat tabrakan di koridor. Setelah dua minggu cuma
              ngeliatin, dia nyamperin cewek di bawah pohon ketapang. Ternyata selama ini
              cewek itu nyatet semua kesialannya.
            </p>
            <Link
              href={`/bab/${first.slug}`}
              className="mt-8 inline-flex min-h-13 items-center rounded-md bg-leather px-7 text-lg font-semibold text-[#fbf7ee] hover:bg-[#2b2523]"
            >
              Baca Bab {first.number}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 sm:px-10">
        <section
          className="mt-16 grid gap-x-16 gap-y-8 lg:mt-24 lg:grid-cols-[2fr_5fr]"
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

        <section className="mt-20 max-w-2xl" aria-labelledby="daftar-bab">
          <h2 id="daftar-bab" className="font-hand text-3xl font-bold text-leather">
            Daftar bab
          </h2>
          <ol className="mt-4">
            {chapters.map((chapter) => (
              <li key={chapter.slug} className="border-y border-rule">
                <Link
                  href={`/bab/${chapter.slug}`}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 py-4 hover:text-leather"
                >
                  <span className="text-xl font-semibold">
                    Bab {chapter.number}: {chapter.title}
                  </span>
                  <span>{chapter.minutes} menit baca</span>
                </Link>
              </li>
            ))}
          </ol>
          <p className="mt-4">Bab berikutnya masih ditulis.</p>
        </section>
      </div>
    </main>
  );
}
