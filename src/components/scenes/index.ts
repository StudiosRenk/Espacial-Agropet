import type { SceneFactory } from "./types";
import { createAquarium } from "./aquarium";
import { createBirds } from "./birds";
import { createBubbles } from "./bubbles";
import { createFishing } from "./fishing";
import { createHeartbeat } from "./heartbeat";
import { createKibble } from "./kibble";
import { createPills } from "./pills";

export type SceneId =
  | "clinica-veterinaria"
  | "banho-e-tosa"
  | "pet-shop"
  | "farmacia"
  | "aquarismo"
  | "pesca"
  | "aves";

type Entry = {
  factory: SceneFactory;
  /** Dica de interação, no canto do palco. Verbo primeiro. */
  hint: string;
  /** Alternativa em texto: canvas não conta nada a quem não enxerga. */
  label: string;
};

/**
 * FORA DE USO desde 17/08/2026, mantido de propósito.
 *
 * Estas cenas alimentavam a antiga seção de departamentos em acordeão. Ela foi
 * substituída pelas faixas com as artes que o cliente produziu
 * (`home/DepartmentBand.tsx`), então nada aqui é importado hoje — o bundle não
 * carrega uma linha disso.
 *
 * Os arquivos ficam porque o trabalho está pronto e testado: se um dia a
 * página quiser um bloco interativo (um aquário na seção de aquarismo, por
 * exemplo), basta montar o `SceneStage` com a fábrica correspondente.
 *
 * Uma cena por departamento. O palco (`SceneStage`) só conhece este mapa —
 * trocar de departamento é trocar a fábrica, e nada mais.
 */
export const scenes: Record<SceneId, Entry> = {
  "clinica-veterinaria": {
    factory: createHeartbeat,
    hint: "Aproxime o cursor · toque para um batimento",
    label:
      "Monitor cardíaco animado: o traçado do eletrocardiograma corre pela tela e a frequência acelera conforme o cursor se aproxima do centro.",
  },
  "banho-e-tosa": {
    factory: createBubbles,
    hint: "Toque para estourar as bolhas",
    label:
      "Banheira animada com bolhas de sabão que sobem, desviam do cursor e estouram em gotas quando tocadas.",
  },
  "pet-shop": {
    factory: createKibble,
    hint: "Toque para despejar ração",
    label:
      "Tigela azul animada recebendo grãos de ração que caem, se empilham e são empurrados pelo cursor.",
  },
  farmacia: {
    factory: createPills,
    hint: "Toque para espalhar",
    label:
      "Cápsulas e comprimidos coloridos flutuando, que se afastam do cursor e se reorganizam sozinhos.",
  },
  aquarismo: {
    factory: createAquarium,
    hint: "Toque para alimentar os peixes",
    label:
      "Aquário animado com cardume que foge do cursor, plantas ondulando e peixes que perseguem a ração jogada com um toque.",
  },
  pesca: {
    factory: createFishing,
    hint: "Arraste a boia",
    label:
      "Cena de pesca com linha que balança de verdade, boia arrastável flutuando na água e peixes nadando ao fundo.",
  },
  aves: {
    factory: createBirds,
    hint: "Toque para espantar o bando",
    label:
      "Bando de pássaros voando em revoada, desviando do cursor e deixando penas caírem quando espantado.",
  },
};
