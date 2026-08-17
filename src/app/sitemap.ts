import type { MetadataRoute } from "next";
import { site } from "@/data/site";

/**
 * A página é única, mas as âncoras entram no mapa: elas aparecem como
 * "sitelinks" em algumas buscas de marca e ajudam o rastreador a entender que
 * clínica, banho e tosa e contato são assuntos distintos dentro dela.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    { url: site.url, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/#servicos`, lastModified: now, priority: 0.8 },
    { url: `${site.url}/#clinica-veterinaria`, lastModified: now, priority: 0.8 },
    { url: `${site.url}/#banho-e-tosa`, lastModified: now, priority: 0.7 },
    { url: `${site.url}/#avaliacoes`, lastModified: now, priority: 0.6 },
    { url: `${site.url}/#perguntas`, lastModified: now, priority: 0.6 },
    { url: `${site.url}/#contato`, lastModified: now, priority: 0.7 },
  ];
}
