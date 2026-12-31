"use client";

import { useSyncExternalStore } from "react";
import { LeafIcon, MoonIcon, SunIcon } from "@/components/icons";
import {
  DEFAULT_SIZE,
  MAX_SIZE,
  getMotion,
  getSize,
  getTheme,
  setMotion,
  setSize,
  setTheme,
  subscribe,
} from "@/lib/preferences";

const buttonClass =
  "inline-flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-md text-leather hover:bg-leather/15 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "light");
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className={buttonClass} onClick={() => setTheme(next)}>
      {next === "dark" ? <MoonIcon /> : <SunIcon />}
      <span className="sr-only">{next === "dark" ? "Mode gelap" : "Mode terang"}</span>
    </button>
  );
}

export function MotionToggle() {
  const enabled = useSyncExternalStore(subscribe, getMotion, () => false);
  const label = enabled ? "Matikan animasi" : "Nyalakan animasi";
  return (
    <button type="button" className={buttonClass} title={label} onClick={() => setMotion(!enabled)}>
      <LeafIcon crossed={!enabled} />
      <span className="sr-only">{label}</span>
    </button>
  );
}

/** Satu tombol "Aa" berisi semua pengaturan baca, supaya header tetap tenang. */
export function ReaderSettings() {
  const size = useSyncExternalStore(subscribe, getSize, () => DEFAULT_SIZE);
  const theme = useSyncExternalStore(subscribe, getTheme, () => "light");
  return (
    <>
      <button
        type="button"
        popoverTarget="pengaturan-baca"
        aria-label="Pengaturan baca"
        className={`${buttonClass} px-3 text-lg font-semibold`}
      >
        Aa
      </button>
      <div id="pengaturan-baca" popover="auto" className="settings">
        <p id="label-ukuran">Ukuran huruf</p>
        <div role="group" aria-labelledby="label-ukuran" className="mt-2 flex gap-2">
          <button
            type="button"
            className="choice text-sm"
            aria-label="Kecilkan huruf"
            disabled={size <= 0}
            onClick={() => setSize(size - 1)}
          >
            A
          </button>
          <button
            type="button"
            className="choice text-2xl"
            aria-label="Besarkan huruf"
            disabled={size >= MAX_SIZE}
            onClick={() => setSize(size + 1)}
          >
            A
          </button>
        </div>
        <p id="label-mode" className="mt-5">
          Mode
        </p>
        <div role="group" aria-labelledby="label-mode" className="mt-2 flex gap-2">
          <button
            type="button"
            className="choice"
            aria-pressed={theme === "light"}
            onClick={() => setTheme("light")}
          >
            <SunIcon /> Terang
          </button>
          <button
            type="button"
            className="choice"
            aria-pressed={theme === "dark"}
            onClick={() => setTheme("dark")}
          >
            <MoonIcon /> Gelap
          </button>
        </div>
      </div>
    </>
  );
}
