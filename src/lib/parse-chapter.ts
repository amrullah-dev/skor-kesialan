export type Span = { text: string; italic: boolean };
export type Paragraph = { index: number; spans: Span[] };
export type Scene = { paragraphs: Paragraph[] };

function parseSpans(text: string): Span[] {
  // Bagian berindeks ganjil adalah teks di antara sepasang tanda bintang.
  return text
    .split(/\*([^*]+)\*/)
    .map((part, index) => ({ text: part, italic: index % 2 === 1 }))
    .filter((span) => span.text !== "");
}

/** Format naskah: paragraf dipisah baris kosong, adegan dipisah `---`, miring pakai `*teks*`. */
export function parseChapter(source: string): Scene[] {
  let index = 0;
  return source
    .replace(/\r\n/g, "\n")
    .split(/^---$/m)
    .map((scene) => ({
      paragraphs: scene
        .split(/\n{2,}/)
        .map((text) => text.trim())
        .filter(Boolean)
        .map((text) => ({ index: index++, spans: parseSpans(text) })),
    }))
    .filter((scene) => scene.paragraphs.length > 0);
}
