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
