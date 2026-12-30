import type { MetadataRoute } from "next";
import { site } from "@/data/site";

// Âncoras são navegação da mesma página, não URLs indexáveis separadas.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url, changeFrequency: "monthly", priority: 1 }];
}
