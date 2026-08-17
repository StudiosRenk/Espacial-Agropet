"use client";

import { useEffect, useRef } from "react";
import type { Pointer, SceneFactory } from "./types";

type Props = {
  factory: SceneFactory;
  className?: string;
  /** Texto da dica de interação exibida no canto do palco. */
  hint?: string;
  /** Descrição para leitor de tela — canvas não conta história sozinho. */
  label: string;
};

/**
 * Palco das cenas interativas.
 *
 * Cuida de tudo que é chato e igual em todas elas: dimensionar o canvas para o
 * DPR da tela, tocar o loop de animação, seguir o ponteiro e — o mais
 * importante — **parar** quando ninguém está olhando. Um `IntersectionObserver`
 * suspende o `requestAnimationFrame` assim que o palco sai da viewport, e o
 * `visibilitychange` faz o mesmo quando a aba vai para segundo plano; sem isso,
 * sete simulações rodariam para sempre em segundo plano comendo bateria.
 *
 * Com `prefers-reduced-motion` a cena é desenhada uma única vez, parada: quem
 * pediu menos movimento continua vendo a ilustração, só que quieta.
 */
export default function SceneStage({ factory, className, hint, label }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const pointer: Pointer = { x: -9999, y: -9999, inside: false, down: false };
    let width = 0;
    let height = 0;
    let scene = factory(1, 1);
    let frame = 0;
    let last = 0;
    let running = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      // Teto de 2 no DPR: acima disso o ganho visual é nulo e o custo de
      // preenchimento em telas grandes deixa de ser.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.round(rect.width * dpr);
      const nextHeight = Math.round(rect.height * dpr);

      /*
        Só mexe no canvas se o tamanho mudou de fato. Atribuir `canvas.width`
        — mesmo o valor que já estava lá — apaga o bitmap, e `scene.resize()`
        costuma reiniciar a simulação. Sem esta guarda, uma notificação
        redundante do ResizeObserver zeraria a cena no meio da interação.
      */
      const changed =
        canvas.width !== nextWidth ||
        canvas.height !== nextHeight ||
        Math.abs(rect.width - width) > 1 ||
        Math.abs(rect.height - height) > 1;

      if (!changed) return;

      width = rect.width;
      height = rect.height;
      canvas.width = nextWidth;
      canvas.height = nextHeight;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene.resize?.(width, height);
    };

    const drawOnce = () => {
      ctx.clearRect(0, 0, width, height);
      scene.draw(ctx);
    };

    const tick = (time: number) => {
      if (!running) return;
      frame = requestAnimationFrame(tick);

      // Aba em segundo plano devolve saltos enormes; 1/30 s de teto evita que
      // a simulação exploda ao voltar.
      const dt = Math.min((time - last) / 1000, 1 / 30);
      last = time;
      if (dt <= 0) return;

      scene.update(dt, pointer);
      drawOnce();
    };

    const start = () => {
      if (running || reduced) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    /* ---------- ponteiro ---------- */

    const toLocal = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const onMove = (event: PointerEvent) => {
      const { x, y } = toLocal(event);
      pointer.x = x;
      pointer.y = y;
      pointer.inside = true;
    };

    const onLeave = () => {
      pointer.inside = false;
      pointer.down = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const onDown = (event: PointerEvent) => {
      const { x, y } = toLocal(event);
      pointer.x = x;
      pointer.y = y;
      pointer.inside = true;
      pointer.down = true;
      scene.tap?.(x, y);
    };

    const onUp = () => {
      pointer.down = false;
    };

    /* ---------- ciclo de vida ---------- */

    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? start() : stop()),
      { threshold: 0.08 },
    );

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (observer) start();
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduced) drawOnce();
    });

    // Dimensiona primeiro, cria a cena já com o tamanho real e desenha o
    // quadro inicial — assim nada aparece esticado no primeiro frame.
    resize();
    scene = factory(width || 1, height || 1);
    drawOnce();

    resizeObserver.observe(canvas);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    return () => {
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [factory]);

  return (
    <div className={`relative overflow-hidden ${className ?? ""}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="block h-full w-full touch-none"
      />
      {hint ? (
        <span className="pointer-events-none absolute right-4 bottom-3 rounded bg-black/30 px-2.5 py-1 font-body text-[0.72rem] font-medium text-white/90">
          {hint}
        </span>
      ) : null}
    </div>
  );
}
