import Image from "next/image";
import sceneNara from "@/assets/scene-nara.webp";
import sceneYuka from "@/assets/scene-yuka.webp";
import { SceneMotion } from "@/components/scene-motion";

const sizes = "(min-width: 640px) 640px, 100vw";

/** Dua lapis dengan kanvas yang sama, supaya Yuka bisa bergerak sendiri. */
export function MeetingScene() {
  return (
    <div data-part="scene" className="scene relative ml-auto w-full max-w-[40rem]">
      <Image
        src={sceneNara}
        alt="Nara duduk di bangku bawah pohon ketapang, menulis di buku cokelatnya sambil melirik Yuka"
        sizes={sizes}
        className="h-auto w-full"
        preload
      />
      <Image
        data-part="yuka"
        src={sceneYuka}
        alt="Yuka melambai kaku dengan pipi merah"
        sizes={sizes}
        className="yuka-startled absolute inset-0 h-full w-full"
        preload
      />
      <blockquote data-part="speech" className="nara-says absolute left-[35%] top-[38%] whitespace-nowrap text-center font-hand leading-tight text-leather">
        <p>“Telingamu</p>
        <p>
          merah. <strong>Lima.”</strong>
        </p>
      </blockquote>
      <SceneMotion />
    </div>
  );
}
