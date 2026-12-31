import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { publishedChapters, type Chapter } from "../src/lib/published-chapters.ts";
import { createNotionGet, fetchChapter, type NotionGet } from "./notion.mts";

const chapter: Chapter = { number: 1, slug: "uji", title: "Uji", file: "uji.md", notionPageId: "bab" };

const rich = (text: string, italic = false) => ({ plain_text: text, annotations: { italic } });
const paragraph = (...rich_text: ReturnType<typeof rich>[]) => ({
  id: "p", type: "paragraph", has_children: false, paragraph: { rich_text },
});
const block = (type: string) => ({ id: "b", type, has_children: false, [type]: {} });
const childPage = (id: string, title: string) => ({
  id, type: "child_page", has_children: true, child_page: { title },
});

/** Notion tiruan dengan pagination dua blok per permintaan. */
function fakeNotion(children: Record<string, unknown[]>, title = "Bab 1 - Uji"): NotionGet {
  return async (requestPath) => {
    const url = new URL(requestPath, "https://notion.test");
    const [, kind, id] = url.pathname.split("/");
    if (kind === "pages") return { properties: { title: { type: "title", title: [rich(title)] } } };
    const start = Number(url.searchParams.get("start_cursor") ?? 0);
    const all = children[id] ?? [];
    const has_more = start + 2 < all.length;
    return { results: all.slice(start, start + 2), has_more, next_cursor: has_more ? String(start + 2) : null };
  };
}

const onePage = (...blocks: unknown[]) => fakeNotion({ bab: [childPage("h1", "Halaman 1")], h1: blocks });

test("naskah Bab 1 yang sekarang kembali persis sama", async () => {
  const file = path.join(import.meta.dirname, "..", "content", publishedChapters[0].file);
  const expected = (await readFile(file, "utf8")).replace(/\r\n/g, "\n");
  const pages = expected.trim().split("\n\n---\n\n");
  const children: Record<string, unknown[]> = {
    bab: [paragraph(rich("Baca berurutan.", true)), ...pages.map((_, i) => childPage(`h${i + 1}`, `Halaman ${i + 1}`))],
  };
  pages.forEach((page, i) => {
    children[`h${i + 1}`] = [
      ...page.split("\n\n").map((text) =>
        paragraph(...text.split(/\*([^*]+)\*/).map((part, n) => rich(part, n % 2 === 1)).filter((r) => r.plain_text)),
      ),
      paragraph(),
    ];
  });
  const { source } = await fetchChapter(fakeNotion(children), chapter);
  assert.equal(source, expected);
});

test("menggabungkan potongan miring, memecah baris, dan menandai adegan", async () => {
  const { source } = await fetchChapter(
    onePage(paragraph(rich("Dia bilang "), rich("ka", true), rich("mu", true), rich(".\nTerus diem.")), block("divider"), paragraph(rich("Besoknya."))),
    chapter,
  );
  assert.equal(source, "Dia bilang *kamu*.\n\nTerus diem.\n\n---\n\nBesoknya.\n");
});

test("gambar dilewati dengan peringatan", async () => {
  const { source, warnings } = await fetchChapter(onePage(block("image"), paragraph(rich("Teks."))), chapter);
  assert.equal(source, "Teks.\n");
  assert.equal(warnings.length, 1);
});

test("menolak halaman yang bukan bab ini", async () => {
  for (const title of ["Kerangka", "Bab 2 - Lain", "Bab 10 - Lain"]) {
    await assert.rejects(fetchChapter(fakeNotion({}, title), chapter), /bukan ke halaman Bab 1/);
  }
});

test("menolak subhalaman lain, urutan salah, blok asing, tanda bintang, dan halaman kosong", async () => {
  const pages = (...titles: string[]) => fakeNotion({
    bab: titles.map((title) => childPage("h", title)), h: [paragraph(rich("Teks."))],
  });
  await assert.rejects(fetchChapter(pages("Halaman 1", "Catatan"), chapter), /berjudul "Catatan"/);
  await assert.rejects(fetchChapter(pages("Halaman 2", "Halaman 1"), chapter), /seharusnya "Halaman 1"/);
  await assert.rejects(fetchChapter(onePage(block("callout")), chapter), /blok "callout" tidak didukung/);
  await assert.rejects(fetchChapter(onePage(paragraph(rich("a * b"))), chapter), /tanda \*/);
  await assert.rejects(fetchChapter(onePage(paragraph()), chapter), /kosong/);
});

test("mengulang saat dibatasi, dan pesan gagal tidak memuat token", async () => {
  let calls = 0;
  const limited: typeof fetch = async () =>
    ++calls === 1 ? new Response("", { status: 429, headers: { "retry-after": "0" } }) : Response.json({ ok: true });
  assert.deepEqual(await createNotionGet("rahasia", limited)("/x"), { ok: true });
  assert.equal(calls, 2);

  const denied: typeof fetch = async () => new Response("", { status: 404 });
  await assert.rejects(createNotionGet("rahasia", denied)("/x"), (error: Error) =>
    /404/.test(error.message) && !error.message.includes("rahasia"));
});
