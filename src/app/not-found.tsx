import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-5 py-24">
      <h1 className="title-hand text-5xl text-leather">Halaman ini nggak ada</h1>
      <p className="mt-5 text-lg">Mungkin alamatnya salah ketik, atau babnya belum terbit.</p>
      <p className="mt-6">
        <Link className="link" href="/#daftar-bab">
          Lihat daftar bab
        </Link>
      </p>
    </main>
  );
}
