import Image, { type StaticImageData } from "next/image";

/** Pas foto karakter. Latarnya selalu terang supaya garis gambarnya tetap terbaca di mode gelap. */
export function Portrait({ src, alt, size }: { src: StaticImageData; alt: string; size: number }) {
  return (
    <div
      className="sheet flex shrink-0 items-end justify-center overflow-hidden rounded-md pt-2"
      style={{ width: size, height: size }}
    >
      <Image src={src} alt={alt} className="h-full w-auto max-w-none translate-y-[5%]" />
    </div>
  );
}
