"use client";

import { useEffect, useRef, type ElementType } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "./gsap";

type Props = {
  text: string;
  className?: string;
  as?: ElementType;
  /** Atraso antes da primeira palavra, em segundos. */
  delay?: number;
  /** Dispara ao entrar na viewport; false anima já na montagem. */
  onScroll?: boolean;
  /** Palavras iguais a alguma desta lista recebem a cor de acento. */
  highlight?: string[];
};

/**
 * Sobe as palavras de dentro de uma máscara, uma atrás da outra.
 *
 * Cada palavra vive em um `span` com `overflow:hidden`; o que anima é a linha
 * interna. Sem blur e sem filtro — só transform e opacity.
 *
 * O texto continua sendo texto no DOM (uma palavra por span), então leitor de
 * tela e indexação leem a frase inteira.
 */
export default function WordReveal({
  text,
  className,
  as: Tag = "span",
  delay = 0,
  onScroll = true,
  highlight = [],
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const words = text.split(" ");

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const lines = el.querySelectorAll<HTMLElement>("[data-word] > span");
    if (lines.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.set(lines, { yPercent: 118, opacity: 0 });

      const animate = () =>
        gsap.to(lines, {
          yPercent: 0,
          opacity: 1,
          duration: 1.05,
          ease: "power4.out",
          stagger: 0.075,
          delay,
        });

      if (!onScroll) {
        animate();
        return;
      }

      ScrollTrigger.create({
        trigger: el,
        start: "top 86%",
        once: true,
        onEnter: animate,
      });
    }, el);

    return () => ctx.revert();
  }, [delay, onScroll, text]);

  return (
    <Tag ref={ref} className={className}>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          data-word
          /*
            O padding vertical evita que acento e perna de "g" sejam cortados
            pela máscara, e a margem negativa devolve o espaço ao ritmo da
            linha. O espaço entre palavras é margem, não caractere: dentro de
            um overflow:hidden o espaço final colapsa e as palavras grudam.
          */
          className="inline-flex overflow-hidden py-[0.12em] my-[-0.12em] align-bottom"
          style={i < words.length - 1 ? { marginRight: "0.26em" } : undefined}
        >
          <span className={highlight.includes(word) ? "text-flare" : undefined}>
            {word}
          </span>
        </span>
      ))}
    </Tag>
  );
}
