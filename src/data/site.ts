/**
 * Dados reais do negócio — todo o site lê daqui.
 *
 * Fonte: perfil do Facebook "Espacial Agro Aves" e ficha do Google
 * (endereço, telefones, avaliação e lista de serviços).
 */

export const site = {
  name: "Espacial Agro Pet",
  legalName: "Espacial Agro Aves",
  shortName: "Espacial",
  url: "https://espacialagropet.com.br",
  tagline: "Clínica veterinária, banho e tosa, pet shop e agropecuária",

  phone: {
    label: "(11) 4351-6019",
    href: "tel:+551143516019",
  },
  whatsapp: {
    label: "(11) 95719-2923",
    number: "5511957192923",
    href: "https://wa.me/5511957192923",
  },
  email: "jmsantim.agropecuaria@gmail.com",

  address: {
    street: "Avenida Capitão Casa, 1399",
    district: "Bairro dos Casa",
    city: "São Bernardo do Campo",
    state: "SP",
    zip: "09812-000",
    full: "Avenida Capitão Casa, 1399 — São Bernardo do Campo, SP, 09812-000",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Avenida+Capit%C3%A3o+Casa+1399+S%C3%A3o+Bernardo+do+Campo+SP",
    /*
      Coordenadas aproximadas da Av. Capitão Casa, em São Bernardo do Campo.
      Confirmar no Google Business antes de publicar — o JSON-LD usa este par.
    */
    geo: { lat: -23.7104, lng: -46.5619 },
  },

  social: {
    instagram: "https://www.instagram.com/espacialagropet/",
    instagramHandle: "@espacialagropet",
    facebook: "https://www.facebook.com/espacialagroaves",
    facebookHandle: "Espacial Agro Aves",
    youtube: "https://www.youtube.com/@zelaosantim",
    youtubeHandle: "zelaosantim",
  },

  hours: [
    { days: "Segunda a sexta", time: "08h — 19h" },
    { days: "Sábado", time: "08h — 18h" },
    { days: "Domingo", time: "09h — 13h" },
  ],
} as const;

/** Números usados na prova social. Só entram aqui dados confirmados. */
export const stats = {
  recommendation: 96, // % de recomendação na ficha do Facebook
  reviews: 11, // avaliações que sustentam esse percentual
  followers: 918, // seguidores do perfil
  fronts: 7, // frentes de atendimento (ver services.ts)
} as const;

/*
  As âncoras de clínica e banho e tosa apontam para as FAIXAS de departamento
  (o id vem do slug em data/services.ts). Se um slug mudar lá, muda aqui.
*/
export const nav = [
  { label: "Departamentos", href: "#servicos" },
  { label: "Clínica", href: "#clinica-veterinaria" },
  { label: "Banho e tosa", href: "#banho-e-tosa" },
  { label: "Avaliações", href: "#avaliacoes" },
  { label: "Dúvidas", href: "#perguntas" },
  { label: "Contato", href: "#contato" },
] as const;
