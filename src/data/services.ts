/**
 * Os sete departamentos da loja.
 *
 * A ORDEM DESTA LISTA É A ORDEM DAS SEÇÕES NA PÁGINA, e ela existe para que a
 * arte alterne de lado sem falha: cada imagem foi feita com o conteúdo em um
 * lado e o espaço livre no outro, então clínica (arte à direita) é seguida de
 * pet shop (arte à esquerda), e assim por diante. Trocar dois itens de lugar
 * quebra o zigue-zague — se precisar reordenar, reordene em pares.
 *
 * Os três primeiros são também os de maior valor para a loja, então a ordem
 * serve à conversão além do desenho.
 */

export type Service = {
  slug: string;
  name: string;
  /** Frase curta de vitrine — uma linha, sem ponto final. */
  summary: string;
  /** Chamada da seção: promessa, não descrição de catálogo. */
  headline: string;
  /** Parágrafo de apoio da seção. */
  lead: string;
  /** Itens concretos: é o que o cliente procura quando chega pela busca. */
  items: string[];
  /** Lado em que a ARTE aparece na imagem. O texto ocupa o lado oposto. */
  side: "left" | "right";
  /** Fundo suave da seção, amostrado da própria arte. */
  tint: string;
  /** Descrição da imagem para quem não a vê. */
  alt: string;
};

export const services: Service[] = [
  {
    slug: "clinica-veterinaria",
    name: "Clínica veterinária",
    summary: "Consulta com clínico geral e especialista, no mesmo endereço",
    headline: "Consulta, vacina e exame sem rodar a cidade",
    lead: "Clínico geral, especialista quando o caso pede, vacinação em dia e exames de sangue e de imagem feitos aqui mesmo. Seu pet não passa por três endereços para descobrir o que tem — e você não perde o dia.",
    items: [
      "Consulta com clínico geral",
      "Consulta com especialista",
      "Vacinação",
      "Exames de sangue",
      "Exames de imagem",
    ],
    side: "right",
    tint: "#f1faf8",
    alt: "Cachorro golden retriever e gato lado a lado com estetoscópio, representando a clínica veterinária",
  },
  {
    slug: "pet-shop",
    name: "Pet shop",
    summary: "Ração, petiscos e higiene das marcas que o seu pet já conhece",
    headline: "A ração que ele já come, na prateleira aqui do lado",
    lead: "Trabalhamos as marcas que o seu pet está acostumado, do saco de ração ao petisco do fim de semana. Se faltar alguma coisa, a gente pede — e ainda leva na sua casa.",
    items: [
      "Ração seca e úmida",
      "Petiscos e ossos",
      "Higiene e limpeza",
      "Coleiras, guias e camas",
      "Brinquedos",
    ],
    side: "left",
    tint: "#fff8e9",
    alt: "Cachorro e gato ao lado de ração, brinquedos e caminha, representando o pet shop",
  },
  {
    slug: "banho-e-tosa",
    name: "Banho e tosa",
    summary: "Do banho de rotina à tosa na tesoura, com hidratação",
    headline: "Ele volta cheiroso, penteado e tranquilo",
    lead: "Atendimento sem correria, com quem entende de cachorro assustado e de gato que não gosta de água. A gente confirma o corte antes de começar e avisa quando estiver pronto.",
    items: [
      "Banho com secagem",
      "Tosa higiênica",
      "Tosa na máquina e na tesoura",
      "Hidratação",
      "Penteado e finalização",
    ],
    side: "right",
    tint: "#f7f3fe",
    alt: "Cachorro shih-tzu de roupão lilás com laço, ao lado de shampoo e toalha, representando o banho e tosa",
  },
  {
    slug: "farmacia",
    name: "Farmácia veterinária",
    summary: "Medicamentos, antipulgas e vermífugos com orientação",
    headline: "O remédio certo, com quem sabe explicar a dose",
    lead: "Antipulgas, vermífugo, dermatológico e medicamento sob prescrição. Traga a receita ou a recomendação do veterinário que a gente confere a dosagem para o peso do seu animal.",
    items: [
      "Medicamentos sob prescrição",
      "Antipulgas e carrapaticidas",
      "Vermífugos",
      "Suplementos e vitaminas",
      "Dermatológicos",
    ],
    side: "left",
    tint: "#f1faf7",
    alt: "Cachorro e gato ao lado de medicamentos e suplementos, representando a farmácia veterinária",
  },
  {
    slug: "aquarismo",
    name: "Aquarismo",
    summary: "Peixes, bombas e tudo para o aquário rodar redondo",
    headline: "Do primeiro aquário ao que já está montado",
    lead: "Peixes ornamentais, bomba, filtro, substrato e o condicionador que salva a água na hora certa. Se o seu aquário está com problema, descreva o que está acontecendo que a gente ajuda a resolver.",
    items: [
      "Peixes ornamentais",
      "Bombas e filtros",
      "Aquários e acessórios",
      "Ração para peixes",
      "Substratos e decoração",
    ],
    side: "right",
    tint: "#f0f8fe",
    alt: "Aquário montado com peixes, plantas e produtos de tratamento de água",
  },
  {
    slug: "pesca",
    name: "Pesca",
    summary: "Vara, anzol, linha e isca para o fim de semana",
    headline: "Sai daqui com a caixa pronta para o sábado",
    lead: "Vara, molinete, linha, anzol, chumbada e isca. É o departamento que quase nenhum pet shop tem — e que faz você resolver tudo numa parada só antes de viajar.",
    items: [
      "Varas e molinetes",
      "Anzóis e linhas",
      "Iscas",
      "Chumbadas e boias",
      "Acessórios",
    ],
    side: "left",
    tint: "#f2f8fd",
    alt: "Caixa de pesca, vara com molinete, puçá e iscas artificiais sobre a madeira",
  },
  {
    slug: "aves",
    name: "Aves e agropecuária",
    summary: "Ração e acessórios para aves, sítio e criação",
    headline: "A agropecuária que a loja nunca deixou de ser",
    lead: "Ração para aves, milho, semente, comedouro, bebedouro, gaiola e o que o sítio pedir. É de onde a Espacial veio, e continua sendo feito com o mesmo conhecimento.",
    items: [
      "Ração para aves",
      "Gaiolas e viveiros",
      "Comedouros e bebedouros",
      "Sementes e mistura",
      "Produtos agropecuários",
    ],
    side: "right",
    tint: "#f5faef",
    alt: "Galinha e pintinho ao lado de ração para aves, milho, bebedouro e saca de grãos",
  },
];
