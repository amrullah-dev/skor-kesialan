type Entry = { day: string; event: string; score: string; corrected?: string };

// Dikutip dari catatan yang dibacakan Nara di Bab 1.
const entries: readonly Entry[] = [
  { day: "Senin", event: "mandangin aku sambil jalan, nabrak tong sampah", score: "7" },
  { day: "Rabu", event: "tersandung di kantin sambil tetap senyum", score: "8" },
  { day: "Kamis", event: "pakai sandal beda sebelah ke minimarket", score: "4" },
  {
    day: "Jumat",
    event: "latihan ngomong di kaca mobil, ternyata di dalamnya ada dosen",
    score: "9½",
    corrected: "8½",
  },
  { day: "Sabtu", event: "nyanyi pakai headset, nggak sadar suaranya keluar", score: "5" },
  { day: "Senin", event: "salah naik angkot, sadarnya setelah terminal", score: "6" },
];

export function ScoreLog() {
  return (
    <table className="w-full border-collapse font-hand text-[1.0625rem] leading-snug sm:text-xl">
      <caption className="sr-only">Catatan Nara soal kesialan Yuka</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Hari</th>
          <th scope="col">Kejadian</th>
          <th scope="col">Skor</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.event} className="border-b border-page-rule last:border-b-0">
            <td className="w-[4.25rem] border-r-2 border-r-margin py-3.5 pl-2.5 pr-1.5 align-top sm:w-28 sm:pl-5">
              {entry.day}
            </td>
            <td className="py-3.5 pl-3 pr-2 align-top sm:pl-4 sm:pr-3">{entry.event}</td>
            <td className="w-10 whitespace-nowrap py-3.5 pr-3 text-right sm:pr-6 align-top text-2xl font-bold leading-none">
              {entry.corrected ? (
                <>
                  <del className="crossed-out max-sm:mb-2 max-sm:ml-auto max-sm:block max-sm:w-fit">{entry.score}</del>{" "}
                  <ins className="rewritten">{entry.corrected}</ins>
                </>
              ) : (
                entry.score
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
