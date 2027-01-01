# Skor Kesialan

Website novel romance komedi kampus tentang Yuka, si hopeless romantic, dan Nara, yang mencatat semua kesialannya. Gratis dibaca, tanpa akun.

**Baca di sini: [skor-kesialan.vercel.app](https://skor-kesialan.vercel.app)**

[![Beranda Skor Kesialan, berbentuk novel terbuka](docs/screenshots/beranda.webp)](https://skor-kesialan.vercel.app)

## Halaman

| Halaman | Link |
|---|---|
| Beranda | [https://skor-kesialan.vercel.app](https://skor-kesialan.vercel.app) |
| Daftar bab | [https://skor-kesialan.vercel.app/#daftar-bab](https://skor-kesialan.vercel.app/#daftar-bab) |
| Bab 1: Skor Kesialan | [https://skor-kesialan.vercel.app/bab/skor-kesialan](https://skor-kesialan.vercel.app/bab/skor-kesialan) |
| Bab 2: Tiga Puluh Tujuh Anak Tangga | [https://skor-kesialan.vercel.app/bab/tiga-puluh-tujuh-anak-tangga](https://skor-kesialan.vercel.app/bab/tiga-puluh-tujuh-anak-tangga) |

### Buku cokelat Nara

Catatan kesialan Yuka, tertulis kata demi kata saat pembaca menggulir ke sana.

[![Catatan Nara berisi hari, kejadian, dan skor](docs/screenshots/buku-nara.webp)](https://skor-kesialan.vercel.app)

### Daftar bab

[![Daftar bab bergaya daftar isi novel](docs/screenshots/daftar-bab.webp)](https://skor-kesialan.vercel.app/#daftar-bab)

### Halaman baca

Hanya tulisan novel, tanpa gambar dan tanpa animasi.

[![Halaman baca Bab 1](docs/screenshots/baca.webp)](https://skor-kesialan.vercel.app/bab/skor-kesialan)

### Mode gelap

[![Beranda dalam mode gelap](docs/screenshots/beranda-gelap.webp)](https://skor-kesialan.vercel.app)

### Di HP

| Beranda | Halaman baca | Mode gelap |
|---|---|---|
| [![Beranda di HP](docs/screenshots/hp-beranda.webp)](https://skor-kesialan.vercel.app) | [![Halaman baca di HP](docs/screenshots/hp-baca.webp)](https://skor-kesialan.vercel.app/bab/skor-kesialan) | [![Halaman baca mode gelap di HP](docs/screenshots/hp-baca-gelap.webp)](https://skor-kesialan.vercel.app/bab/skor-kesialan) |

## Fitur

- **Lanjut baca:** posisi terakhir tersimpan di browser pembaca, sampai ke paragrafnya.
- **Pengaturan baca:** lima ukuran huruf, mode terang dan gelap.
- **Beranda yang hidup:** sampul terbuka, daun ketapang jatuh, Yuka dan pohonnya bisa diklik. Animasi bisa dimatikan, dan otomatis mati kalau perangkat pembaca meminta gerakan dikurangi.
- **Naskah dari Notion:** bab ditulis di Notion, lalu disalin ke repo dengan satu perintah.

## Menjalankan di komputer sendiri

Butuh Node.js 24. Dibuat dengan Next.js App Router, TypeScript, dan Tailwind CSS. Semua halaman statis, tanpa database.

```
npm install
npm run dev
```

Buka http://localhost:3000. Sebelum push, jalankan `npm run lint`, `npm test`, dan `npm run build`.

Di Windows, masuk ke folder proyek dengan huruf besar-kecil yang sama persis dengan nama foldernya (`C:\Projects`, bukan `C:\projects`). Kalau berbeda, build gagal dengan error `useContext`.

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
