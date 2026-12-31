"use client";

import { useSyncExternalStore } from "react";
import {
  DEFAULT_SIZE,
  MAX_SIZE,
  getSize,
  getTheme,
  setSize,
  setTheme,
  subscribe,
} from "@/lib/preferences";

const buttonClass =
  "h-11 min-w-11 cursor-pointer rounded-md px-2 text-leather hover:bg-rule/50 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "light");
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className={buttonClass} onClick={() => setTheme(next)}>
      {next === "dark" ? "Gelap" : "Terang"}
      <span className="sr-only">, ganti mode tampilan</span>
    </button>
  );
}

export function SizeControls() {
  const size = useSyncExternalStore(subscribe, getSize, () => DEFAULT_SIZE);
  return (
    <div role="group" aria-label="Ukuran huruf" className="flex">
      <button
        type="button"
        className={`${buttonClass} text-sm`}
        aria-label="Kecilkan huruf"
        disabled={size <= 0}
        onClick={() => setSize(size - 1)}
      >
        A
      </button>
      <button
        type="button"
        className={`${buttonClass} text-xl`}
        aria-label="Besarkan huruf"
        disabled={size >= MAX_SIZE}
        onClick={() => setSize(size + 1)}
      >
        A
      </button>
    </div>
  );
}
