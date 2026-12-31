import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { parseChapter, type Scene } from "./parse-chapter";
import { publishedChapters, type Chapter } from "./published-chapters";

export { publishedChapters };

export function findChapter(slug: string): Chapter | undefined {
  return publishedChapters.find((chapter) => chapter.slug === slug);
}

export async function readScenes(chapter: Chapter): Promise<Scene[]> {
  const source = await readFile(
    path.join(process.cwd(), "content", chapter.file),
    "utf8",
  );
  return parseChapter(source);
}

export function readingMinutes(scenes: Scene[]): number {
  const words = scenes
    .flatMap((scene) => scene.paragraphs)
    .flatMap((paragraph) => paragraph.spans)
    .reduce((total, span) => total + span.text.split(/\s+/).filter(Boolean).length, 0);
  return Math.max(1, Math.round(words / 200));
}

export function countParagraphs(scenes: Scene[]): number {
  return scenes.reduce((total, scene) => total + scene.paragraphs.length, 0);
}

/** Paragraf pertama bab, dipakai sebagai cuplikan di daftar bab. */
export function openingLine(scenes: Scene[]): string {
  return scenes[0].paragraphs[0].spans.map((span) => span.text).join("");
}

/** Warna panel tiap bab, berulang setiap empat bab. */
export function chapterTone(chapter: Chapter): string {
  const tones = ["tone-0", "tone-1", "tone-2", "tone-3"] as const;
  return tones[(chapter.number - 1) % tones.length];
}
