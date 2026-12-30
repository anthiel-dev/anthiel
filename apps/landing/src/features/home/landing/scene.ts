export type Scene = "seeds" | "posy" | "street";

/**
 * Picks this visit's scene, never the one shown last, and marks it on <html>.
 * It is also printed into the page and run before the first paint, so it must stand on its own.
 */
export function pickScene(): Scene {
  const root = document.documentElement;
  if (root.dataset.scene) return root.dataset.scene as Scene;

  const key = "anthiel.scene";
  let last: string | null = null;
  try {
    last = localStorage.getItem(key);
  } catch {}

  const others = (["seeds", "posy", "street"] as const).filter((scene) => scene !== last);
  const scene = others[Math.floor(Math.random() * others.length)]!;
  root.dataset.scene = scene;
  try {
    localStorage.setItem(key, scene);
  } catch {}
  return scene;
}
