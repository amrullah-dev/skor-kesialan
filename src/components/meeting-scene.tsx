import Image from "next/image";
import sceneNara from "@/assets/scene-nara.webp";
import sceneYuka from "@/assets/scene-yuka.webp";

const sizes = "(min-width: 1024px) 700px, (min-width: 640px) 760px, 100vw";

/** Dua lapis dengan kanvas yang sama, supaya Yuka bisa bergerak sendiri. */
export function MeetingScene() {
  return (
    <div className="scene absolute bottom-0 right-0 h-full">
      <Image
        src={sceneNara}
        alt="Nara duduk di bangku bawah pohon ketapang, menulis di buku cokelatnya sambil melirik Yuka"
        sizes={sizes}
        className="h-full w-full"
        preload
      />
      <Image
        src={sceneYuka}
        alt="Yuka melambai kaku dengan pipi merah"
        sizes={sizes}
        className="yuka-startled absolute inset-0 h-full w-full"
        preload
      />
      <blockquote className="nara-says absolute left-[37%] top-[38%] whitespace-nowrap text-center font-hand leading-tight">
        <p>“Telingamu</p>
        <p>
          merah. <strong>Lima.”</strong>
        </p>
      </blockquote>
    </div>
  );
}
