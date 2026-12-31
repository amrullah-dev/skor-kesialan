const base = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export function MoonIcon() {
  return (
    <svg {...base}>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
    </svg>
  );
}

export function SunIcon() {
  return (
    <svg {...base}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
  );
}

/** Daun ketapang. Dicoret saat animasi mati. */
export function LeafIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg {...base}>
      <path d="M5 19c0-9 4.5-14 14.5-14.5C20 14 15 19 9 18.5M5 19c2-4.5 5-7.5 9-9.5" />
      {crossed && <path d="m4 4 16 16" />}
    </svg>
  );
}

export function BackIcon() {
  return (
    <svg {...base}>
      <path d="m14.5 5.5-6.5 6.5 6.5 6.5" />
    </svg>
  );
}
