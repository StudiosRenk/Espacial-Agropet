import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Site institucional sem servidor: o build gera out/ para public_html.
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
