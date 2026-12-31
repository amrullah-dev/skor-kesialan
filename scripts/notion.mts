import type { Chapter } from "../src/lib/published-chapters.ts";

const API_URL = "https://api.notion.com/v1";
const API_VERSION = "2026-12-01";
const MAX_ATTEMPTS = 5;

type Json = Record<string, unknown>;
type RichText = { text: string; italic: boolean };
type Block = { id: string; type: string; hasChildren: boolean; data: Json };

export type NotionGet = (path: string) => Promise<unknown>;
export type SyncedChapter = { source: string; warnings: string[] };

function asObject(value: unknown, label: string): Json {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`Respons Notion tidak dikenali: ${label} bukan object`);
  }
  return value as Json;
}

function asArray(value: unknown, label: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`Respons Notion tidak dikenali: ${label} bukan array`);
  return value;
}

function asString(value: unknown, label: string): string {
  if (typeof value !== "string") throw new Error(`Respons Notion tidak dikenali: ${label} bukan string`);
  return value;
}

function parseRichText(value: unknown): RichText[] {
  return asArray(value, "rich_text").map((item) => {
    const richText = asObject(item, "rich_text");
    return {
      text: asString(richText.plain_text, "plain_text"),
      italic: asObject(richText.annotations, "annotations").italic === true,
    };
  });
}

function describeFailure(status: number): string {
  if (status === 401) return "Token ditolak. Periksa NOTION_TOKEN di .env.local.";
  if (status === 403) return "Token tidak punya izin Read content.";
  if (status === 404) return "Halaman tidak ditemukan, atau belum dihubungkan ke koneksi Notion ini.";
  return "Coba lagi nanti.";
}

export function createNotionGet(token: string, fetchImpl: typeof fetch = fetch): NotionGet {
  return async (path) => {
    for (let attempt = 1; ; attempt++) {
      const response = await fetchImpl(`${API_URL}${path}`, {
        headers: { Authorization: `Bearer ${token}`, "Notion-Version": API_VERSION },
        signal: AbortSignal.timeout(30_000),
      });
      if (response.ok) return response.json();

      const canRetry = response.status === 429 || response.status === 529;
      if (!canRetry || attempt === MAX_ATTEMPTS) {
        throw new Error(`Notion menjawab ${response.status}. ${describeFailure(response.status)}`);
      }
      const header = response.headers.get("retry-after");
      const seconds = header === null ? NaN : Number(header);
      const wait = Number.isFinite(seconds) ? seconds : 2 ** attempt;
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
    }
  };
}

async function readTitle(get: NotionGet, pageId: string): Promise<string> {
  const page = asObject(await get(`/pages/${pageId}`), "page");
  for (const value of Object.values(asObject(page.properties, "properties"))) {
    const property = asObject(value, "property");
    if (property.type === "title") {
      return parseRichText(property.title).map(({ text }) => text).join("");
    }
  }
  throw new Error(`Halaman ${pageId} tidak punya judul`);
}

async function readBlocks(get: NotionGet, blockId: string): Promise<Block[]> {
  const blocks: Block[] = [];
  let cursor: string | null = null;
  do {
    const query = new URLSearchParams({ page_size: "100" });
    if (cursor) query.set("start_cursor", cursor);
    const list = asObject(await get(`/blocks/${blockId}/children?${query}`), "list");
    for (const item of asArray(list.results, "results")) {
      const block = asObject(item, "block");
      if (block.in_trash === true) continue;
      const type = asString(block.type, "block.type");
      blocks.push({
        id: asString(block.id, "block.id"),
        type,
        hasChildren: block.has_children === true,
        data: asObject(block[type], type),
      });
    }
    cursor = list.has_more === true ? asString(list.next_cursor, "next_cursor") : null;
  } while (cursor);
  return blocks;
}

/** Satu paragraf Notion menjadi satu paragraf naskah per baris (Shift+Enter memulai paragraf baru). */
function toParagraphs(richText: RichText[], label: string): string[] {
  const lines: RichText[][] = [[]];
  for (const { text, italic } of richText) {
    if (text.includes("*")) {
      throw new Error(`${label}: ada tanda * di "${text.slice(0, 60)}". Pakai format miring dari Notion.`);
    }
    text.split("\n").forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part === "") return;
      const line = lines[lines.length - 1];
      const previous = line.at(-1);
      // Notion bisa memecah satu kalimat miring jadi beberapa potong.
      if (previous && previous.italic === italic) previous.text += part;
      else line.push({ text: part, italic });
    });
  }
  return lines
    .map((line) =>
      line
        .map(({ text, italic }) => (italic && text.trim() ? `*${text}*` : text))
        .join("")
        .trim(),
    )
    .filter(Boolean);
}

function toScenes(blocks: Block[], label: string, warnings: string[]): string[] {
  const scenes: string[][] = [[]];
  for (const block of blocks) {
    if (block.type === "image") {
      warnings.push(`${label}: gambar dilewati, halaman baca hanya teks`);
    } else if (block.type === "divider") {
      scenes.push([]);
    } else if (block.type === "paragraph" && !block.hasChildren) {
      scenes[scenes.length - 1].push(...toParagraphs(parseRichText(block.data.rich_text), label));
    } else {
      const reason = block.type === "paragraph" ? "paragraf dengan isi menjorok" : `blok "${block.type}"`;
      throw new Error(`${label}: ${reason} tidak didukung. Ubah jadi paragraf biasa di Notion.`);
    }
  }
  return scenes.filter((scene) => scene.length > 0).map((scene) => scene.join("\n\n"));
}

export async function fetchChapter(get: NotionGet, chapter: Chapter): Promise<SyncedChapter> {
  const name = `Bab ${chapter.number}`;
  const warnings: string[] = [];

  // Penjaga supaya ID yang salah tempel tidak menayangkan catatan atau bab lain.
  const title = await readTitle(get, chapter.notionPageId);
  if (title !== name && !title.startsWith(`${name} `)) {
    throw new Error(`${name}: notionPageId mengarah ke "${title}", bukan ke halaman ${name}`);
  }
  if (title !== `${name} - ${chapter.title}`) {
    warnings.push(`${name}: judul di Notion "${title}", di situs "${chapter.title}"`);
  }

  const pages = (await readBlocks(get, chapter.notionPageId)).filter(({ type }) => type === "child_page");
  if (pages.length === 0) throw new Error(`${name}: tidak ada subhalaman "Halaman N"`);

  const scenes: string[] = [];
  for (const [index, page] of pages.entries()) {
    const pageTitle = asString(page.data.title, "child_page.title").trim();
    const expected = `Halaman ${index + 1}`;
    if (pageTitle !== expected) {
      throw new Error(`${name}: subhalaman ke-${index + 1} berjudul "${pageTitle}", seharusnya "${expected}"`);
    }
    const label = `${name}, ${expected}`;
    const pageScenes = toScenes(await readBlocks(get, page.id), label, warnings);
    if (pageScenes.length === 0) throw new Error(`${label}: kosong`);
    scenes.push(...pageScenes);
  }
  return { source: `${scenes.join("\n\n---\n\n")}\n`, warnings };
}
