"use client";

import { useEffect, useRef, useState } from "react";

export function PortfolioScene() {
  const mount = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let generation = 0;
    let dispose: (() => void) | undefined;

    async function sync() {
      if (!el) return;
      const attempt = ++generation;
      dispose?.();
      dispose = undefined;
      el.dataset.sceneState = "fallback";
      if (paused || motion.matches) return;
      try {
        const { startScene } = await import("./scene-engine");
        if (generation !== attempt) return;
        dispose = startScene(el);
      } catch {
        el.dataset.sceneState = "fallback";
      }
    }
    void sync();
    motion.addEventListener("change", sync);
    return () => { generation++; dispose?.(); motion.removeEventListener("change", sync); };
  }, [paused]);

  return <>
    <div ref={mount} aria-hidden data-scene-state="fallback" className="portfolio-scene" />
    <button className="portfolio-motion-toggle" type="button" onClick={() => setPaused(v => !v)} aria-pressed={paused} aria-label="Pause 3D motion">
      {paused ? "Resume 3D" : "Pause 3D"}
    </button>
  </>;
}
