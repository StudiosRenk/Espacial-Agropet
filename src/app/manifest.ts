import type { MetadataRoute } from "next";
import { site } from "@/data/site";

/**
 * Manifesto do site. Não é PWA instalável de verdade — não há service worker —
 * mas dá nome, ícone e cor certos quando alguém adiciona o site à tela inicial
 * do celular, que é como muito cliente volta a uma loja de bairro.
 */
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} — ${site.tagline}`,
    short_name: site.name,
    description:
      "Clínica veterinária, banho e tosa, pet shop e agropecuária em São Bernardo do Campo.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#b2e6f5",
    lang: "pt-BR",
    categories: ["shopping", "lifestyle", "medical"],
    icons: [
      { src: "/images/logo.png", sizes: "640x640", type: "image/png", purpose: "any" },
      { src: "/images/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
