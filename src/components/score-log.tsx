import { Fragment } from "react";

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
    <table className="w-full border-collapse font-hand text-lg leading-snug text-leather sm:text-xl">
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
          <tr key={entry.event} data-score-row className="border-y border-rule">
            <td className="w-16 border-r-2 border-r-leaf/60 py-3.5 pr-2 align-top sm:w-24">
              {entry.day}
            </td>
            <td className="py-3.5 pl-4 pr-3 align-top">
              {/* Dipisah per kata supaya Nara bisa menulisnya satu per satu. */}
              {entry.event.split(" ").map((word, index) => (
                <Fragment key={index}>
                  {index > 0 && " "}
                  <span data-word>{word}</span>
                </Fragment>
              ))}
            </td>
            <td data-score className="w-10 whitespace-nowrap py-3.5 text-right align-top text-2xl font-bold leading-none">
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
