import ScrollReveal from "@/components/motion/ScrollReveal";
import { stats } from "@/data/site";

/**
 * Barra de confiança, logo abaixo da hero.
 *
 * Quem chega numa página de clínica veterinária decide em segundos se vale
 * continuar lendo. Estes quatro fatos respondem, nessa ordem, às perguntas que
 * seguram a decisão: dá para confiar, resolve tudo, atende quando eu preciso e
 * chega até mim.
 *
 * O respiro no topo é grande de propósito: é onde as nuvens da hero terminam,
 * e texto colado nelas quebraria a emenda entre as duas seções.
 */
const facts = [
  {
    value: `${stats.googleRating.toFixed(1).replace(".", ",")}/5`,
    label: "no Google",
    note: `${stats.googleReviews} avaliações`,
  },
  {
    value: "7",
    label: "departamentos",
    note: "Da consulta à ração das aves",
  },
  {
    value: "6 dias",
    label: "por semana",
    note: "De segunda a sábado",
  },
  {
    value: "Taxi Dog",
    label: "e entregas",
    note: "Buscamos e levamos na região",
  },
];

export default function TrustBar() {
  return (
    <section className="bg-white pt-16 pb-4 lg:pt-24 lg:pb-8">
      <div className="shell">
        <ScrollReveal
          className="grid grid-cols-2 gap-x-8 gap-y-10 border-y border-line py-10 lg:grid-cols-4 lg:gap-x-12 lg:py-12"
          y={18}
          stagger={0.07}
        >
          {facts.map((fact) => (
            <div key={fact.label}>
              <p className="font-heading text-[1.9rem] leading-none font-bold text-space lg:text-[2.3rem]">
                {fact.value}
              </p>
              <p className="mt-2 font-heading text-[0.92rem] font-bold text-grape">
                {fact.label}
              </p>
              <p className="mt-1.5 text-[0.85rem] leading-snug text-muted">{fact.note}</p>
            </div>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
