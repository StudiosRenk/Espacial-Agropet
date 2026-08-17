import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import ScrollProgress from "@/components/ScrollProgress";
import SmoothScroll from "@/components/motion/SmoothScroll";
import { site } from "@/data/site";
import { jsonLd, metaDescription } from "@/lib/jsonLd";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

/*
  Montserrat pega o mesmo desenho geométrico do título da arte da hero — 'a' de
  dois andares, terminais retos — só que numa família que carrega o site
  inteiro sem parecer cartaz.
*/
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const title = `${site.name} — Clínica veterinária e pet shop em ${site.address.city}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: title,
    template: `%s | ${site.name}`,
  },
  description: metaDescription,

  /*
    Palavras-chave não pesam mais no ranqueamento do Google, mas a lista
    continua servindo de guia editorial: se um termo está aqui, ele precisa
    aparecer em texto de verdade na página — e todos aparecem.
  */
  keywords: [
    "pet shop São Bernardo do Campo",
    "clínica veterinária São Bernardo do Campo",
    "veterinário Bairro dos Casa",
    "banho e tosa São Bernardo do Campo",
    "vacina para cachorro São Bernardo",
    "exame de sangue veterinário São Bernardo",
    "farmácia veterinária São Bernardo do Campo",
    "agropecuária São Bernardo do Campo",
    "aquarismo São Bernardo do Campo",
    "loja de pesca São Bernardo do Campo",
    "ração para aves São Bernardo",
    "taxi dog São Bernardo do Campo",
    "entrega de ração em casa São Bernardo",
  ],

  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.legalName,
  category: "Pet shop e clínica veterinária",
  alternates: { canonical: "/" },

  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: site.url,
    siteName: site.name,
    title,
    description: metaDescription,
    images: [
      {
        url: "/images/og.jpg",
        width: 1200,
        height: 630,
        alt: `${site.name} — mais amor, mais cuidado, mais pet`,
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title,
    description: metaDescription,
    images: ["/images/og.jpg"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  /*
    Sinais de negócio local que não têm campo próprio no Metadata do Next.
    O Google os lê como dica de geolocalização da página, e são o mesmo par de
    coordenadas do JSON-LD.
  */
  other: {
    "geo.region": "BR-SP",
    "geo.placename": site.address.city,
    "geo.position": `${site.address.geo.lat};${site.address.geo.lng}`,
    ICBM: `${site.address.geo.lat}, ${site.address.geo.lng}`,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#b2e6f5" },
    { media: "(prefers-color-scheme: dark)", color: "#2a1b4a" },
  ],
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${montserrat.variable} antialiased`}
    >
      <body className="flex min-h-screen flex-col">
        {/* JSON-LD estático, sem entrada de usuário */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-space focus:px-5 focus:py-3 focus:font-heading focus:text-sm focus:font-bold focus:text-white"
        >
          Pular para o conteúdo
        </a>

        <SmoothScroll />
        <ScrollProgress />
        <Header />
        <main id="conteudo" className="flex-1">
          {children}
        </main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  );
}
