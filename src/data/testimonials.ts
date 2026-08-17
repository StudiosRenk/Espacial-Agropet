/**
 * ATENÇÃO — CONTEÚDO PROVISÓRIO, TROCAR ANTES DE PUBLICAR.
 *
 * Os depoimentos abaixo são exemplos de redação, NÃO são avaliações reais.
 * Publicar avaliação inventada como se fosse de cliente é propaganda enganosa
 * (CDC, art. 37) e derruba a página nos rich results do Google.
 *
 * Para trocar: abra as avaliações reais no Facebook/Google, copie o texto e o
 * primeiro nome de quem escreveu e substitua os itens desta lista. O percentual
 * de recomendação e a contagem de avaliações ficam em `data/site.ts` (stats) e
 * já são reais.
 */

export type Testimonial = {
  quote: string;
  author: string;
  /** Contexto curto: bairro, nome do pet, serviço usado. */
  context: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "Levei minha cadela para a consulta e saí no mesmo dia com exame de sangue feito e a vacina em dia. Não precisei rodar a cidade atrás de nada.",
    author: "Exemplo de depoimento",
    context: "Consulta e vacinação",
  },
  {
    quote:
      "A tosa ficou do jeito que eu pedi e ele voltou cheiroso e calmo. Dá para ver que sabem lidar com cachorro medroso.",
    author: "Exemplo de depoimento",
    context: "Banho e tosa",
  },
  {
    quote:
      "Peço a ração pelo WhatsApp e chega em casa no mesmo dia. Para quem trabalha fora, isso vale ouro.",
    author: "Exemplo de depoimento",
    context: "Entrega na região",
  },
  {
    quote:
      "Fui atrás de bomba para o aquário e acabei resolvendo a ração das aves também. É a única loja aqui perto que tem tudo junto.",
    author: "Exemplo de depoimento",
    context: "Aquarismo e aves",
  },
];
