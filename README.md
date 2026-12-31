# Skor Kesialan

Prototipe website novel. Next.js App Router, semua halaman statis, tanpa database.

```
npm install
npm run dev
```

## Sinkronisasi dari Notion

Sekali saja, siapkan token:

1. Buka https://app.notion.com/developers/connections, buat koneksi baru dengan metode API token dan izin Read content saja.
2. Di halaman bab yang mau tayang, buka menu `•••`, Connections, lalu tambahkan koneksi itu. Hubungkan per bab, jangan halaman induk novelnya, supaya catatan dan kerangka tidak ikut terbuka.
3. Isi `NOTION_TOKEN` di `.env.local` (contohnya di `.env.example`).

Setelah itu:

```
npm run sync -- --check   # lihat perubahan tanpa menulis file
npm run sync              # tulis naskah ke content/
```

Notion adalah sumber naskah: suntingan langsung di `content/` akan tertimpa. Gambar dilewati. Sinkronisasi berhenti tanpa menulis apa pun kalau menemukan blok selain paragraf dan garis pemisah.

## Menerbitkan bab

1. Di Notion, judul halamannya `Bab N - Judul`, dengan subhalaman `Halaman 1`, `Halaman 2`, dan seterusnya. Tiap halaman menjadi satu adegan.
2. Hubungkan halaman bab itu ke koneksi Notion.
3. Tambahkan bab ke `publishedChapters` di `src/lib/published-chapters.ts`. Bab di luar daftar itu tidak disinkronkan dan tidak tayang.
4. Jalankan `npm run sync`.

## Rilis di Vercel

Import repo ini di Vercel. Framework terbaca otomatis sebagai Next.js, dan tidak ada environment variable yang perlu diisi: `NOTION_TOKEN` hanya dipakai di komputer sendiri.

Alur memperbarui naskah: `npm run sync`, `npm run build`, commit, lalu push. Vercel merilis ulang setiap ada push ke `main`.

Situs belum bisa muncul di Google. Kalau novel sudah resmi terbit, hapus baris `robots` di `src/app/layout.tsx`.
