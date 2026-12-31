import { readStorage, writeStorage } from "./storage";

/** Sebelum paragraf ini pembaca dianggap baru membuka bab, bukan sudah lanjut membaca. */
export const MIN_PARAGRAPH = 8;

const keyFor = (slug: string) => `position:${slug}`;

/** Posisi disimpan sebagai nomor paragraf, jadi tetap tepat walau ukuran huruf berubah. */
export function getPosition(slug: string): number | null {
  const raw = readStorage(keyFor(slug));
  return raw !== null && /^[1-9]\d*$/.test(raw) ? Number(raw) : null;
}

export function savePosition(slug: string, paragraph: number | null): void {
  writeStorage(keyFor(slug), paragraph ? String(paragraph) : null);
}

export const paragraphId = (index: number) => `p-${index}`;
