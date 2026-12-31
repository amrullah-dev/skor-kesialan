import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseChapter } from "../src/lib/parse-chapter.ts";
import { publishedChapters } from "../src/lib/published-chapters.ts";
import { createNotionGet, fetchChapter } from "./notion.mts";

const contentDir = path.join(import.meta.dirname, "..", "content");

async function readExisting(file: string): Promise<string | null> {
  try {
    return (await readFile(file, "utf8")).replace(/\r\n/g, "\n");
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return null;
    throw error;
  }
}

const countParagraphs = (source: string) =>
  parseChapter(source).flatMap((scene) => scene.paragraphs).length;

async function main() {
  const checkOnly = process.argv.includes("--check");
  const token = process.env.NOTION_TOKEN?.trim();
  if (!token) throw new Error("NOTION_TOKEN belum diisi. Salin .env.example ke .env.local, lalu isi tokennya.");

  const get = createNotionGet(token);
  const updates: { file: string; source: string }[] = [];

  for (const chapter of publishedChapters) {
    const { source, warnings } = await fetchChapter(get, chapter);
    for (const warning of warnings) console.warn(`Perhatian: ${warning}`);

    const file = path.join(contentDir, chapter.file);
    const existing = await readExisting(file);
    if (existing === source) {
      console.log(`Bab ${chapter.number}: tidak ada perubahan`);
      continue;
    }
    const before = existing === null ? "baru" : `${countParagraphs(existing)} paragraf`;
    console.log(`Bab ${chapter.number}: ${before} -> ${countParagraphs(source)} paragraf`);
    updates.push({ file, source });
  }

  // Tulis setelah semua bab terbaca, supaya kegagalan di tengah tidak mengubah apa pun.
  if (checkOnly) {
    console.log("Mode cek, tidak ada file yang ditulis.");
    return;
  }
  for (const { file, source } of updates) await writeFile(file, source, "utf8");
}

main().catch((error: unknown) => {
  console.error(`Sinkronisasi gagal: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
