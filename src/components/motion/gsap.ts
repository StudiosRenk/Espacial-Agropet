"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Registro único do plugin — importar daqui em vez de registrar em cada
// componente evita avisos de registro duplicado no Fast Refresh.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/** true quando o visitante pediu menos movimento (ou estamos no servidor). */
export function prefersReducedMotion() {
  return (
    typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export { gsap, ScrollTrigger };
