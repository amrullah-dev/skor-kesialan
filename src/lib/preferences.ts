import { writeStorage } from "./storage";

export type Theme = "light" | "dark";
export const THEME_KEY = "theme";
export const SIZE_KEY = "size";
export const MAX_SIZE = 4;
export const DEFAULT_SIZE = 1;

/** Dijalankan sebelum paint pertama supaya tema dan ukuran huruf tidak berkedip. */
export const preferencesScript = `(function(){var d=document.documentElement,t,s;try{t=localStorage.getItem("${THEME_KEY}");s=localStorage.getItem("${SIZE_KEY}")}catch(e){}
d.dataset.theme=t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
d.dataset.size=/^[0-${MAX_SIZE}]$/.test(s||"")?s:"${DEFAULT_SIZE}"})()`;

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
