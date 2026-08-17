"use client";

import { useEffect, useRef } from "react";

/**
 * Fio de progresso no topo da página.
 *
 * Anima `scaleX` dentro de um rAF em vez de `width`, então não força layout a
 * cada frame — é a diferença entre um fio suave e um fio que engasga.
 */
export default function ScrollProgress() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? window.scrollY / max : 0;
      el.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[70] h-[3px] bg-transparent"
    >
      <div
        ref={ref}
        className="h-full origin-left scale-x-0 bg-grape"
      />
    </div>
  );
}
