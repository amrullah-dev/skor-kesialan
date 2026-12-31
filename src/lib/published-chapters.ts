export type Chapter = {
  number: number;
  slug: string;
  title: string;
  file: string;
  /** Halaman "Bab N - Judul" di Notion, sumber naskah untuk `npm run sync`. */
  notionPageId: string;
};

/** Hanya bab di daftar ini yang disinkronkan dan tayang. Catatan, kerangka, dan draf tidak pernah ikut. */
export const publishedChapters: readonly Chapter[] = [
  {
    number: 1,
    slug: "skor-kesialan",
    title: "Skor Kesialan",
    file: "bab-1.md",
    notionPageId: "446a0ef54acc81f685c9f6387944a143",
  },
  {
    number: 2,
    slug: "tiga-puluh-tujuh-anak-tangga",
    title: "Tiga Puluh Tujuh Anak Tangga",
    file: "bab-2.md",
    notionPageId: "446a0ef54acc81128cf0d0a6170ae370",
  },
];
