import { useEffect, useRef, type RefObject } from "react";

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const COLOURS = ["#f2644b", "#f7b500", "#f08fb8", "#4a8ae6"];
const REACH = 150;

type Seed = { x: number; y: number; colour: number; turn: number; size: number; open: number };

/** Seeds in a sunflower's spiral, which open into flowers round the pointer. */
export function Seeds({ blooming }: { blooming: RefObject<boolean> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current!;
    const host = element.parentElement!;
    const words = host.querySelector(".landing-letter")!;
    const pen = element.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seeds: Seed[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    let wave = 0;
    let pointer: { x: number; y: number } | null = null;

    function sow() {
      width = host.clientWidth;
      height = host.clientHeight;
      const ratio = Math.min(window.devicePixelRatio, 2);
      element.width = width * ratio;
      element.height = height * ratio;
      pen.setTransform(ratio, 0, 0, ratio, 0, 0);
      const clearX = words.clientWidth / 2 + 36;
      const clearY = words.clientHeight / 2 + 36;
      seeds = [];
      for (let n = 0; ; n++) {
        const away = 15.5 * Math.sqrt(n);
        if (away > Math.hypot(width, height) / 2 + 10) break;
        const x = Math.cos(n * GOLDEN) * away;
        const y = Math.sin(n * GOLDEN) * away;
        // A rounded clearing for the words.
        if ((Math.abs(x) / clearX) ** 4 + (Math.abs(y) / clearY) ** 4 < 1) continue;
        if (Math.abs(x) > width / 2 + 8 || Math.abs(y) > height / 2 + 8) continue;
        const chance = Math.abs(Math.sin(n * 91.7) * 1000) % 1;
        seeds.push({
          x: x + width / 2,
          y: y + height / 2,
          colour: Math.floor(chance * COLOURS.length),
          turn: chance * 6,
          size: 7.5 + chance * 3.5,
          open: still && chance > 0.86 ? chance : 0,
        });
      }
    }

    function draw() {
      pen.clearRect(0, 0, width, height);
      pen.fillStyle = "#a9b8ae";
      pen.beginPath();
      for (const { x, y, open } of seeds) {
        if (open > 0.06) continue;
        pen.moveTo(x + 1.3, y);
        pen.arc(x, y, 1.3, 0, 7);
      }
      pen.fill();
      COLOURS.forEach((colour, index) => {
        pen.fillStyle = colour;
        pen.beginPath();
        for (const seed of seeds) {
          if (seed.colour !== index || seed.open <= 0.06) continue;
          const size = seed.size * seed.open;
          for (let petal = 0; petal < 5; petal++) {
            const angle = seed.turn + seed.open * 1.2 + (petal * Math.PI * 2) / 5;
            const x = seed.x + Math.cos(angle) * size * 0.56;
            const y = seed.y + Math.sin(angle) * size * 0.56;
            pen.moveTo(x + size * 0.42, y);
            pen.arc(x, y, size * 0.42, 0, 7);
          }
        }
        pen.fill();
      });
      pen.fillStyle = "#fffdf2";
      pen.beginPath();
      for (const { x, y, open, size } of seeds) {
        if (open <= 0.06) continue;
        pen.moveTo(x + size * open * 0.26, y);
        pen.arc(x, y, size * open * 0.26, 0, 7);
      }
      pen.fill();
    }

    function grow(now: number) {
      const passed = Math.min(0.05, (now - last) / 1000);
      last = now;
      wave = blooming.current ? wave + passed * 1500 : 0;
      // Until someone moves, a slow visitor goes round the words.
      const at = pointer ?? {
        x: width / 2 + Math.cos(now / 2600) * width * 0.38,
        y: height / 2 + Math.sin(now / 2600) * height * 0.38,
      };
      const opening = 1 - Math.exp(-passed * 11);
      const closing = 1 - Math.exp(-passed * 1.1);
      for (const seed of seeds) {
        const near = Math.max(0, 1 - Math.hypot(seed.x - at.x, seed.y - at.y) / REACH);
        const reached = Math.hypot(seed.x - width / 2, seed.y - height / 2) < wave;
        const target = reached ? 1 : Math.min(1, near * 1.6);
        seed.open += (target - seed.open) * (target > seed.open ? opening : closing);
      }
      draw();
      frame = requestAnimationFrame(grow);
    }

    function follow(event: PointerEvent) {
      pointer = { x: event.clientX, y: event.clientY };
    }
    function leave() {
      pointer = null;
    }
    const resize = new ResizeObserver(() => {
      sow();
      draw();
    });

    resize.observe(host);
    resize.observe(words);
    sow();
    draw();
    if (!still) {
      window.addEventListener("pointermove", follow);
      window.addEventListener("pointerdown", follow);
      document.documentElement.addEventListener("pointerleave", leave);
      frame = requestAnimationFrame(grow);
    }
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("pointerdown", follow);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [blooming]);

  return <canvas ref={canvas} aria-hidden="true" />;
}
