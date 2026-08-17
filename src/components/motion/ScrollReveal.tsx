"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "./gsap";

type Props = {
  children: ReactNode;
  className?: string;
  /** Seletor dos filhos a revelar, relativo ao container. */
  selector?: string;
  /** Deslocamento vertical inicial, em px. */
  y?: number;
  /** Escala inicial (1 = sem zoom). */
  scale?: number;
  /** Intervalo entre os itens de um mesmo lote, em segundos. */
  stagger?: number;
  duration?: number;
  as?: ElementType;
};

/**
 * Revela os filhos em cascata conforme entram na viewport
 * (`ScrollTrigger.batch`, uma vez por item).
 *
 * O estado inicial é aplicado por JS — nunca por CSS — para que o conteúdo
 * continue visível se o script falhar ou se o visitante pedir menos movimento.
 * Anima só `opacity`/`transform`, então roda na GPU.
 */
export default function ScrollReveal({
  children,
  className,
  selector = ":scope > *",
  y = 34,
  scale = 1,
  stagger = 0.08,
  duration = 0.85,
  as: Tag = "div",
}: Props) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const items = Array.from(el.querySelectorAll<HTMLElement>(selector));
    if (items.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.set(items, { opacity: 0, y, scale, willChange: "transform, opacity" });

      ScrollTrigger.batch(items, {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration,
            ease: "power3.out",
            stagger,
            overwrite: true,
            clearProps: "willChange",
          }),
      });
    }, el);

    return () => ctx.revert();
  }, [selector, y, scale, stagger, duration]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
