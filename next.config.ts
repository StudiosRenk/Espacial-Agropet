import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Todas as imagens são locais (public/images). O Next converte para
    // AVIF/WebP sob demanda.
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
