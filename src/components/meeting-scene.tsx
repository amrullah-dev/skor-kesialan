import Image from "next/image";
import sceneNara from "@/assets/scene-nara.webp";
import sceneYuka from "@/assets/scene-yuka.webp";

const sizes = "(min-width: 1280px) 760px, (min-width: 640px) 640px, 100vw";

/** Dua lapis dengan kanvas yang sama, supaya Yuka bisa bergerak sendiri. */
export function MeetingScene() {
  return (
    <div className="scene relative ml-auto w-full max-w-[40rem] xl:absolute xl:right-0 xl:top-0 xl:h-full xl:w-auto xl:max-w-none">
      <Image
        src={sceneNara}
        alt="Nara duduk di bangku bawah pohon ketapang, menulis di buku cokelatnya sambil melirik Yuka"
        sizes={sizes}
        className="h-auto w-full xl:h-full xl:w-auto xl:max-w-none"
        preload
      />
      <Image
        src={sceneYuka}
        alt="Yuka melambai kaku dengan pipi merah"
        sizes={sizes}
        className="yuka-startled absolute inset-0 h-full w-full"
        preload
      />
      <blockquote className="nara-says absolute left-[37%] top-[38%] whitespace-nowrap text-center font-hand leading-tight text-leather">
        <p>“Telingamu</p>
        <p>
          merah. <strong>Lima.”</strong>
        </p>
      </blockquote>
    </div>
  );
}
