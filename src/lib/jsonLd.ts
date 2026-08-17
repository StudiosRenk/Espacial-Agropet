import { site, stats } from "@/data/site";
import { services } from "@/data/services";
import { faq } from "@/data/faq";

/**
 * Dados estruturados da página.
 *
 * Tudo sai dos mesmos arquivos que a interface lê (`data/*`), então texto na
 * tela e texto no schema não podem divergir — divergência aqui é o clássico
 * "marcação não corresponde ao conteúdo visível", que desqualifica o rich
 * result inteiro.
 *
 * São quatro nós num só grafo, ligados por `@id`:
 *
 * - `VeterinaryCare` — a ficha do negócio (endereço, horário, telefones), com
 *   os sete departamentos declarados em `department`. É o que alimenta a busca
 *   local e o painel do Google.
 * - `OfferCatalog` — o que a loja vende/faz, item a item.
 * - `FAQPage` — as sete perguntas, candidatas a aparecer expandidas na busca e
 *   material pronto para assistentes de IA citarem.
 * - `WebSite` / `WebPage` — amarra a página ao negócio.
 */

const DESCRIPTION =
  "Clínica veterinária, banho e tosa, pet shop, farmácia, aquarismo, pesca e agropecuária no Bairro dos Casa, em São Bernardo do Campo. Taxi Dog e entregas na região.";

const ORG_ID = `${site.url}/#organization`;
const PAGE_ID = `${site.url}/#webpage`;
const SITE_ID = `${site.url}/#website`;

const address = {
  "@type": "PostalAddress",
  streetAddress: site.address.street,
  addressLocality: site.address.city,
  addressRegion: site.address.state,
  postalCode: site.address.zip,
  addressCountry: "BR",
};

const openingHours = [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "08:00",
    closes: "19:00",
  },
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Saturday"],
    opens: "08:00",
    closes: "18:00",
  },
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Sunday"],
    opens: "09:00",
    closes: "13:00",
  },
];

/*
  Cada departamento vira um nó próprio. É o que permite ao Google entender que
  o mesmo endereço responde por "pet shop", "clínica veterinária" e
  "agropecuária" — três buscas diferentes, um negócio só.
*/
const departments = services.map((service) => ({
  "@type":
    service.slug === "clinica-veterinaria"
      ? "VeterinaryCare"
      : service.slug === "farmacia"
        ? "Pharmacy"
        : "PetStore",
  name: `${site.name} — ${service.name}`,
  description: service.summary,
  address,
  telephone: site.phone.label,
  parentOrganization: { "@id": ORG_ID },
}));

const business = {
  "@type": ["VeterinaryCare", "PetStore"],
  "@id": ORG_ID,
  name: site.name,
  legalName: site.legalName,
  alternateName: site.legalName,
  description: DESCRIPTION,
  url: site.url,
  telephone: site.phone.label,
  email: site.email,
  image: `${site.url}/images/og.jpg`,
  logo: {
    "@type": "ImageObject",
    url: `${site.url}/images/logo.png`,
    width: 640,
    height: 640,
  },
  priceRange: "$",
  currenciesAccepted: "BRL",
  paymentAccepted: "Dinheiro, Pix, cartão de débito, cartão de crédito",
  address,
  hasMap: site.address.mapsUrl,
  geo: {
    "@type": "GeoCoordinates",
    latitude: site.address.geo.lat,
    longitude: site.address.geo.lng,
  },
  areaServed: [
    { "@type": "City", name: "São Bernardo do Campo" },
    { "@type": "City", name: "Santo André" },
    { "@type": "City", name: "Diadema" },
    { "@type": "City", name: "São Caetano do Sul" },
  ],
  knowsLanguage: "pt-BR",
  sameAs: [site.social.instagram, site.social.facebook, site.social.youtube],
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: `+55${site.whatsapp.number.slice(2)}`,
      areaServed: "BR",
      availableLanguage: "Portuguese",
    },
  ],
  openingHoursSpecification: openingHours,
  department: departments,
  makesOffer: services.flatMap((service) =>
    service.items.map((item) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: item,
        category: service.name,
        provider: { "@id": ORG_ID },
        areaServed: { "@type": "City", name: site.address.city },
      },
    })),
  ),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Departamentos",
    itemListElement: services.map((service) => ({
      "@type": "OfferCatalog",
      name: service.name,
      description: service.summary,
      itemListElement: service.items.map((item) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: item },
      })),
    })),
  },

  /*
    Sem `aggregateRating`. O que existe hoje é um percentual de recomendação do
    Facebook (96% em 11 avaliações), que NÃO é nota de 1 a 5 — declarar isso
    como `ratingValue` é dado estruturado inválido e motivo de penalização.
    Quando houver nota real no Google, ela entra aqui.
  */
};

const faqPage = {
  "@type": "FAQPage",
  "@id": `${site.url}/#faq`,
  mainEntity: faq.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
};

const website = {
  "@type": "WebSite",
  "@id": SITE_ID,
  url: site.url,
  name: site.name,
  inLanguage: "pt-BR",
  publisher: { "@id": ORG_ID },
};

const webpage = {
  "@type": "WebPage",
  "@id": PAGE_ID,
  url: site.url,
  name: `${site.name} — Clínica veterinária e pet shop em ${site.address.city}`,
  description: DESCRIPTION,
  isPartOf: { "@id": SITE_ID },
  about: { "@id": ORG_ID },
  primaryImageOfPage: { "@type": "ImageObject", url: `${site.url}/images/og.jpg` },
  inLanguage: "pt-BR",
  breadcrumb: {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: site.url },
    ],
  },
};

export const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [business, faqPage, website, webpage],
};

export const metaDescription = DESCRIPTION;

/** Usado no texto da página e no `<meta>` para não divergirem. */
export const reviewSummary = `${stats.recommendation}% de recomendação em ${stats.reviews} avaliações`;
