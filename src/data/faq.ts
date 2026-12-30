/**
 * Perguntas frequentes.
 *
 * Cada item alimenta duas coisas ao mesmo tempo: a seção visível e o
 * `FAQPage` do JSON-LD. Por isso as respostas são escritas em texto corrido e
 * autossuficiente — é assim que aparecem no resultado do Google e é assim que
 * um assistente de IA vai citá-las, sem o contexto da página em volta.
 *
 * As perguntas repetem, de propósito, os termos que as pessoas realmente
 * digitam ("precisa agendar", "atende no domingo", "quanto custa"). Inventar
 * pergunta bonita que ninguém faz não traz ninguém.
 */

export type FaqItem = { question: string; answer: string };

export const faq: FaqItem[] = [
  {
    question: "Precisa agendar para levar meu pet na clínica veterinária?",
    answer:
      "Consultas com clínico geral costumam ser atendidas por ordem de chegada, mas o ideal é chamar no WhatsApp (11) 95719-2923 antes de sair de casa: assim confirmamos se o veterinário está no consultório naquele horário e você não espera à toa. Para consulta com especialista e exames de imagem, o agendamento é sempre necessário.",
  },
  {
    question: "A Espacial Agro Pet faz exames de sangue no local?",
    answer:
      "Sim. A coleta é feita na própria clínica, na Avenida Capitão Casa, 1396, e o resultado é interpretado pelo veterinário que acompanha o seu pet. Também realizamos exames de imagem, o que evita ter de procurar outro endereço para fechar o diagnóstico.",
  },
  {
    question: "Vocês buscam e levam o pet para o banho e tosa?",
    answer:
      "Sim, esse é o Taxi Dog. Buscamos o seu pet em casa, trazemos para o banho, a tosa ou a consulta e devolvemos depois. O serviço atende o Bairro dos Casa e a região próxima, em São Bernardo do Campo — consulte a disponibilidade para o seu endereço pelo WhatsApp.",
  },
  {
    question: "Fazem entrega de ração e medicamento em casa?",
    answer:
      "Fazemos entrega na região. Você manda o pedido pelo WhatsApp (11) 95719-2923 — ração, petisco, antipulgas, medicamento com receita, produto de higiene ou item de aquarismo — e combinamos a entrega no seu endereço.",
  },
  {
    question: "Quanto custa o banho e tosa?",
    answer:
      "O preço depende do porte do animal, do tipo de pelagem e do serviço escolhido (banho, tosa higiênica, tosa na máquina, tosa na tesoura ou hidratação). Mande uma foto do seu pet pelo WhatsApp que passamos o valor exato antes de você trazer.",
  },
  {
    question: "Qual o endereço e o horário de funcionamento?",
    answer:
      "Ficamos na Avenida Capitão Casa, 1396, no Bairro dos Casa, em São Bernardo do Campo (CEP 09812-000). Abrimos de segunda a sexta das 8h às 18h e aos sábados das 8h às 16h. Aos domingos, estamos fechados. Em feriados, confirme o horário pelo telefone (11) 4351-6019.",
  },
  {
    question: "Além de cães e gatos, vocês atendem outros animais?",
    answer:
      "Sim. A loja nasceu como agropecuária e mantém as linhas de aves (ração, gaiolas, comedouros e acessórios), aquarismo (peixes ornamentais, bombas, filtros e aquários) e pesca (varas, anzóis, linhas e iscas), além de produtos agropecuários.",
  },
];
