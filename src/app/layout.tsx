import type { Metadata } from "next";
import { Literata, Shantell_Sans } from "next/font/google";
import { InlineScript } from "@/components/inline-script";
import { preferencesScript } from "@/lib/preferences";
import "./globals.css";

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const shantell = Shantell_Sans({
  variable: "--font-shantell",
  subsets: ["latin"],
  axes: ["BNCE", "INFM"],
});

export const metadata: Metadata = {
  title: { default: "Skor Kesialan", template: "%s | Skor Kesialan" },
  description:
    "Novel romance komedi kampus tentang Yuka, si hopless romantic, dan Nara, yang mencatat semua kesialannya.",
  // Masih prototipe. Hapus baris ini saat novel resmi terbit.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${literata.variable} ${shantell.variable}`}
      suppressHydrationWarning
    >
      <body>
        <InlineScript html={preferencesScript} />
        {children}
      </body>
    </html>
  );
}
