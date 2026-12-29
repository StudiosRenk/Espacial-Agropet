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
    street: "Avenida Capitão Casa, 1396",
    district: "Bairro dos Casa",
    city: "São Bernardo do Campo",
    state: "SP",
    zip: "09812-000",
    full: "Avenida Capitão Casa, 1396 — São Bernardo do Campo, SP, 09812-000",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Espacial+Agro+Pet&query_place_id=ChIJy78sem5BzpQReCqBaSd0N7Q",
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
    { days: "Segunda a sexta", time: "08h — 18h" },
    { days: "Sábado", time: "08h — 16h" },
    { days: "Domingo", time: "Fechado" },
  ],
} as const;

/** Números usados na prova social. Só entram aqui dados confirmados. */
export const stats = {
  googleRating: 4.9, // Consulta ao perfil público em 29/12/2026
  googleReviews: 207,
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
