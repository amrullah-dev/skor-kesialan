"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { startHomeMotion, type HomeMotion } from "@/lib/home-motion";
import { finishOpening, getMotion, subscribe } from "@/lib/preferences";

const OPENING_MS = 2500;

/** Menghidupkan beranda, dan memberi area klik di atas Yuka dan pohon ketapang. */
export function SceneMotion() {
  const enabled = useSyncExternalStore(subscribe, getMotion, () => false);
  const motion = useRef<HomeMotion | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const running = startHomeMotion();
    motion.current = running;
    // Sampul hanya dibuka sekali per kunjungan, tidak setiap kembali dari bab.
    const timer = window.setTimeout(finishOpening, OPENING_MS);
    return () => {
      window.clearTimeout(timer);
      running.stop();
      motion.current = null;
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <button
        type="button"
        aria-label="Kagetkan Yuka"
        className="absolute bottom-0 left-0 z-10 h-[92%] w-[33%] cursor-pointer"
        onClick={() => motion.current?.startleYuka()}
      />
      <button
        type="button"
        aria-label="Goyangkan pohon ketapang"
        className="absolute right-0 top-0 z-10 h-[30%] w-[66%] cursor-pointer"
        onClick={() => motion.current?.shakeTree()}
      />
    </>
  );
}
