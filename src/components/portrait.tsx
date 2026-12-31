import Image, { type StaticImageData } from "next/image";

/** Pas foto karakter. Latarnya selalu terang supaya garis gambarnya tetap terbaca di mode gelap. */
export function Portrait({ src, alt, className }: { src: StaticImageData; alt: string; className: string }) {
  return (
    <div className={`flex shrink-0 items-end justify-center overflow-hidden rounded-full bg-[#cfe1ea] ${className}`}>
      <Image src={src} alt={alt} className="h-full w-auto max-w-none translate-y-[6%]" />
    </div>
  );
}
