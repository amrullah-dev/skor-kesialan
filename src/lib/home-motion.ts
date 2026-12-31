import leafImage from "@/assets/leaf.webp";

/** Bagian halaman yang digerakkan, ditandai dengan atribut data-part. */
type Part = "scene" | "cover" | "speech" | "yuka" | "portrait" | "portrait-frame";

const MAX_LEAVES = 16;
const LEAF_INTERVAL_MS = 1600;
const WRITE_MS_PER_WORD = 85;

function findPart(name: Part): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-part="${name}"]`);
}

const between = (min: number, max: number) => min + Math.random() * (max - min);

export type HomeMotion = {
  startleYuka: () => void;
  shakeTree: () => void;
  stop: () => void;
};

/**
 * Menjalankan semua gerak di beranda. Tidak ada yang disembunyikan lewat CSS:
 * tanpa JavaScript, atau setelah stop(), halaman tampil utuh dan diam.
 */
export function startHomeMotion(): HomeMotion {
  const animations = new Set<Animation>();
  const cleanups: (() => void)[] = [];
  let stopped = false;

  function animate(
    element: Element,
    keyframes: Keyframe[],
    options: KeyframeAnimationOptions,
  ): Animation {
    const animation = element.animate(keyframes, { fill: "backwards", ...options });
    animations.add(animation);
    animation.addEventListener("finish", () => animations.delete(animation));
    return animation;
  }

  // Tunggu sampul selesai dibuka. Tanpa sampul, langsung mulai.
  const opening = Promise.allSettled(
    (findPart("cover")?.getAnimations() ?? []).map(({ finished }) => finished),
  );

  function afterOpening(callback: () => void) {
    void opening.then(() => {
      if (!stopped) callback();
    });
  }

  const scene = findPart("scene");
  const yuka = findPart("yuka");

  function startleYuka() {
    if (!yuka) return;
    animate(
      yuka,
      [
        { transform: "none" },
        { transform: "translateY(-5%) rotate(3deg)", offset: 0.25 },
        { transform: "translateY(0) rotate(-1.5deg)", offset: 0.5 },
        { transform: "translateY(-1.2%) rotate(0.7deg)", offset: 0.7 },
        { transform: "none" },
      ],
      { duration: 620, easing: "ease-out" },
    );
  }

  let leafCount = 0;

  function dropLeaf(delay = 0) {
    if (!scene || leafCount >= MAX_LEAVES) return;
    leafCount += 1;
    const { clientWidth: width, clientHeight: height } = scene;
    const size = width * between(0.035, 0.055);
    const startX = width * between(0.32, 0.92);
    const startY = height * between(0.08, 0.2);
    const landingY = height * between(0.93, 0.98) - size;
    const drift = -width * between(0.02, 0.16);
    const sway = width * between(0.02, 0.05);
    const phase = between(0, Math.PI * 2);
    const startAngle = between(-60, 60);
    const spin = between(80, 220) * (Math.random() < 0.5 ? -1 : 1);

    const leaf = document.createElement("img");
    leaf.src = leafImage.src;
    leaf.alt = "";
    leaf.className = "falling-leaf";
    leaf.style.width = `${size}px`;
    scene.append(leaf);

    // Jatuhnya berayun: 16 titik cukup untuk lengkung yang halus.
    const steps = 16;
    const falling: Keyframe[] = Array.from({ length: steps + 1 }, (_, step) => {
      const t = step / steps;
      const swing = Math.sin(phase + t * Math.PI * 5);
      const x = startX + drift * t + sway * swing;
      const y = startY + (landingY - startY) * t;
      const angle = startAngle + spin * t + 22 * swing;
      return {
        transform: `translate(${x}px, ${y}px) rotate(${angle}deg)`,
        opacity: step === 0 ? 0 : 1,
        offset: t * 0.82,
      };
    });
    const landed = falling[steps].transform;
    const animation = animate(
      leaf,
      [
        ...falling,
        { transform: landed, opacity: 1, offset: 0.92 },
        { transform: landed, opacity: 0, offset: 1 },
      ],
      { duration: between(5200, 8000), delay },
    );
    const remove = () => {
      leaf.remove();
      leafCount -= 1;
    };
    animation.addEventListener("finish", remove);
    animation.addEventListener("cancel", remove);
  }

  function shakeTree() {
    for (let index = 0; index < 9; index += 1) dropLeaf(index * between(40, 110));
  }

  function observe(
    element: Element,
    threshold: number,
    onChange: (visible: boolean, observer: IntersectionObserver) => void,
  ) {
    const observer = new IntersectionObserver(
      (records, self) => onChange(records[records.length - 1].isIntersecting, self),
      { threshold },
    );
    observer.observe(element);
    cleanups.push(() => observer.disconnect());
  }

  function prepareMeeting() {
    const speech = findPart("speech");
    const speak = speech
      ? animate(
          speech,
          [
            { opacity: 0, transform: "rotate(-3deg) scale(0.8)" },
            { opacity: 1, transform: "rotate(-3deg) scale(1.06)", offset: 0.7 },
            { opacity: 1, transform: "rotate(-3deg)" },
          ],
          { duration: 360, delay: 350, easing: "ease-out" },
        )
      : null;
    speak?.pause();

    afterOpening(() => {
      speak?.play();
      const surprise = window.setTimeout(startleYuka, 850);
      cleanups.push(() => window.clearTimeout(surprise));
      if (!scene) return;

      let visible = false;
      observe(scene, 0.2, (isVisible) => {
        visible = isVisible;
      });
      dropLeaf();
      const timer = window.setInterval(() => {
        if (visible && !document.hidden) dropLeaf();
      }, LEAF_INTERVAL_MS);
      cleanups.push(() => window.clearInterval(timer));
    });
  }

  function preparePortrait() {
    const portrait = findPart("portrait");
    const frame = findPart("portrait-frame");
    if (!portrait || !frame) return;
    const peek = animate(
      portrait,
      [
        { transform: "translateY(100%)" },
        { transform: "translateY(-3%)", offset: 0.75 },
        { transform: "none" },
      ],
      { duration: 800, delay: 150, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
    );
    peek.pause();
    observe(frame, 0.45, (isVisible, observer) => {
      if (!isVisible) return;
      peek.play();
      observer.disconnect();
    });
  }

  /** Menyiapkan satu baris catatan dalam keadaan kosong, siap ditulis. */
  function prepareLine(row: Element): { animations: Animation[]; duration: number } {
    const words = [...row.querySelectorAll("[data-word]")];
    const score = row.querySelector("[data-score]");
    const wrong = row.querySelector("del");
    const corrected = row.querySelector("ins");

    const line = words.map((word, index) =>
      animate(word, [{ opacity: 0 }, { opacity: 1 }], {
        duration: 140,
        delay: index * WRITE_MS_PER_WORD,
      }),
    );
    const pop: Keyframe[] = [
      { opacity: 0, transform: "scale(1.7) rotate(-8deg)" },
      { opacity: 1, transform: "none" },
    ];
    let duration = words.length * WRITE_MS_PER_WORD;
    if (score) {
      line.push(animate(score, pop, { duration: 220, delay: duration, easing: "ease-out" }));
      duration += 220;
    }
    if (wrong && corrected) {
      line.push(
        animate(wrong, [{ backgroundSize: "0 3px" }, { backgroundSize: "100% 3px" }], {
          duration: 320,
          delay: duration + 500,
          easing: "ease-out",
        }),
        animate(corrected, pop, { duration: 260, delay: duration + 900, easing: "ease-out" }),
      );
      duration += 1160;
    }
    line.forEach((animation) => animation.pause());
    return { animations: line, duration };
  }

  /** Nara menulis satu baris pada satu waktu, walau beberapa baris terlihat bersamaan. */
  function prepareScoreLog() {
    const lines = new Map(
      [...document.querySelectorAll("[data-score-row]")].map((row) => [row, prepareLine(row)]),
    );
    let penFreeAt = 0;

    // Satu observer untuk semua baris, supaya urutannya mengikuti urutan di halaman.
    const observer = new IntersectionObserver(
      (records) => {
        for (const { isIntersecting, target } of records) {
          const line = lines.get(target);
          if (!isIntersecting || !line) continue;
          observer.unobserve(target);
          const now = performance.now();
          const startAt = Math.max(now, penFreeAt);
          penFreeAt = startAt + line.duration;
          const timer = window.setTimeout(
            () => line.animations.forEach((animation) => animation.play()),
            startAt - now,
          );
          cleanups.push(() => window.clearTimeout(timer));
        }
      },
      { threshold: 0.6 },
    );
    cleanups.push(() => observer.disconnect());
    afterOpening(() => lines.forEach((_, row) => observer.observe(row)));
  }

  prepareMeeting();
  preparePortrait();
  prepareScoreLog();

  return {
    startleYuka,
    shakeTree,
    stop() {
      stopped = true;
      cleanups.forEach((cleanup) => cleanup());
      [...animations].forEach((animation) => animation.cancel());
      animations.clear();
    },
  };
}
