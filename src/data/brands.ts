/**
 * Marcas exibidas na faixa "Marcas que trabalhamos".
 *
 * REVISAR COM A LOJA: a lista foi montada com as marcas mais pedidas em pet
 * shop e agropecuária no Brasil. Exibir marca que a loja não vende gera
 * frustração no balcão — tire da lista o que não estiver em estoque.
 *
 * Sobre as logos: `logo` aponta para um arquivo em `public/images/marcas/`.
 * Onde não há arquivo, a marca aparece como wordmark tipográfico na cor dela —
 * some sozinho assim que o arquivo entrar. Os sites das fabricantes bloqueiam
 * download automatizado (403), então as cinco que estão aqui vieram do
 * Wikimedia Commons; as demais precisam do material que o representante de
 * cada marca fornece à loja.
 */

export type Brand = {
  name: string;
  /** Caminho do arquivo em public/, quando houver logo oficial. */
  logo?: string;
  /** Cor do wordmark, quando não há logo. Aproximação da cor de marca. */
  color?: string;
  /** Para que serve — usado no `alt` e na leitura por voz. */
  segment: "Cães e gatos" | "Aves" | "Peixes";
};

export const brands: Brand[] = [
  { name: "Royal Canin", logo: "/images/marcas/royal-canin.png", segment: "Cães e gatos" },
  { name: "Golden", color: "#c8102e", segment: "Cães e gatos" },
  { name: "Purina", logo: "/images/marcas/purina.png", segment: "Cães e gatos" },
  { name: "Premier", color: "#00693c", segment: "Cães e gatos" },
  { name: "Pedigree", logo: "/images/marcas/pedigree.png", segment: "Cães e gatos" },
  { name: "Whiskas", color: "#5b2d8e", segment: "Cães e gatos" },
  { name: "Hill's", logo: "/images/marcas/hills.png", segment: "Cães e gatos" },
  { name: "Magnus", color: "#e3001b", segment: "Cães e gatos" },
  { name: "Special Dog", color: "#0a5ba9", segment: "Cães e gatos" },
  { name: "Fórmula Natural", color: "#2e7d32", segment: "Cães e gatos" },
  { name: "N&D Farmina", color: "#111827", segment: "Cães e gatos" },
  { name: "Alcon", color: "#0072bc", segment: "Peixes" },
  { name: "Poytara", color: "#e94e1b", segment: "Peixes" },
  { name: "Nutricon", color: "#0b6fb4", segment: "Peixes" },
  { name: "Megazoo", color: "#f39200", segment: "Aves" },
  { name: "Nutrópica", color: "#7ab929", segment: "Aves" },
  { name: "Zootekna", color: "#b8860b", segment: "Aves" },
];
