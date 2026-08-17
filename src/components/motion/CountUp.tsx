"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "./gsap";

type Props = {
  to: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
};

/**
 * Conta de zero até o número quando ele entra na tela.
 *
 * O valor final já vai no HTML: se o JS não rodar, o visitante lê o número
 * certo em vez de um zero parado.
 */
export default function CountUp({
  to,
  suffix = "",
  prefix = "",
  duration = 1.9,
  className,
}: Props) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const counter = { value: 0 };

      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: () => {
          gsap.to(counter, {
            value: to,
            duration,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = `${prefix}${Math.round(counter.value)}${suffix}`;
            },
          });
        },
      });

      el.textContent = `${prefix}0${suffix}`;
    }, el);

    return () => ctx.revert();
  }, [to, suffix, prefix, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {to}
      {suffix}
    </span>
  );
}
