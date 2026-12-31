import { writeStorage } from "./storage";

export type Theme = "light" | "dark";
export const THEME_KEY = "theme";
export const SIZE_KEY = "size";
export const MOTION_KEY = "motion";
export const MAX_SIZE = 4;
export const DEFAULT_SIZE = 1;

/** Dijalankan sebelum paint pertama supaya tema, ukuran huruf, dan sampul tidak berkedip. */
export const preferencesScript = `(function(){var d=document.documentElement,t,s,m;try{t=localStorage.getItem("${THEME_KEY}");s=localStorage.getItem("${SIZE_KEY}");m=localStorage.getItem("${MOTION_KEY}")}catch(e){}
d.dataset.theme=t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
d.dataset.size=/^[0-${MAX_SIZE}]$/.test(s||"")?s:"${DEFAULT_SIZE}";
d.dataset.motion=m==="on"||m==="off"?m:matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"on";
if(d.dataset.motion==="on")d.dataset.opening=""})()`;

const listeners = new Set<() => void>();

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function getSize(): number {
  return Number(document.documentElement.dataset.size ?? DEFAULT_SIZE);
}

/** Tanpa pilihan pembaca, gerak mengikuti setelan "kurangi gerakan" di perangkatnya. */
export function getMotion(): boolean {
  return document.documentElement.dataset.motion === "on";
}

export function setMotion(enabled: boolean): void {
  const value = enabled ? "on" : "off";
  document.documentElement.dataset.motion = value;
  if (enabled) document.documentElement.dataset.opening = "";
  else finishOpening();
  writeStorage(MOTION_KEY, value);
  listeners.forEach((listener) => listener());
}

/** Selama atribut ini ada, sampul buku di beranda tampil dan dibuka. */
export function finishOpening(): void {
  delete document.documentElement.dataset.opening;
}

export function setTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  writeStorage(THEME_KEY, theme);
  listeners.forEach((listener) => listener());
}

export function setSize(size: number): void {
  const next = String(Math.min(MAX_SIZE, Math.max(0, size)));
  document.documentElement.dataset.size = next;
  writeStorage(SIZE_KEY, next);
  listeners.forEach((listener) => listener());
}
