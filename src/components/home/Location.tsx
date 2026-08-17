import SectionHeading from "@/components/ui/SectionHeading";
import ScrollReveal from "@/components/motion/ScrollReveal";
import { site } from "@/data/site";

/**
 * Endereço, horário e contatos — a parte que a pessoa abre no celular parada
 * na calçada. Tudo clicável: telefone disca, endereço abre o mapa.
 *
 * O iframe do Google Maps entra com `loading="lazy"`: ele sozinho pesa mais que
 * a página inteira e não pode disputar banda com a hero.
 */
export default function Location() {
  const items = [
    {
      label: "Endereço",
      value: `${site.address.street} — ${site.address.city}, ${site.address.state}`,
      href: site.address.mapsUrl,
      external: true,
    },
    {
      label: "Telefone",
      value: site.phone.label,
      href: site.phone.href,
      external: false,
    },
    {
      label: "WhatsApp",
      value: site.whatsapp.label,
      href: site.whatsapp.href,
      external: true,
    },
    {
      label: "E-mail",
      value: site.email,
      href: `mailto:${site.email}`,
      external: false,
    },
  ];

  return (
    <section id="contato" className="relative bg-white py-24 lg:py-32">
      <div className="shell">
        <SectionHeading
          title="No Bairro dos Casa, em São Bernardo do Campo"
          lead="Estacionamento na avenida, atendimento de segunda a domingo e entrega para os bairros vizinhos."
        />

        <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <ScrollReveal y={22} stagger={0.08}>
            <div className="border-t border-line">
              {items.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  {...(item.external
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="group block border-b border-line py-6"
                >
                  {/* O rótulo já diz o que é; o pictograma ao lado seria a
                      mesma informação duas vezes */}
                  <span className="block font-heading text-[0.68rem] font-bold tracking-[0.2em] text-muted-light uppercase">
                    {item.label}
                  </span>
                  <span className="mt-1.5 block font-heading text-[1.05rem] font-bold text-space transition-colors duration-300 group-hover:text-grape">
                    {item.value}
                  </span>
                </a>
              ))}
            </div>

            <div className="mt-9">
              <h3 className="font-heading text-[0.68rem] font-bold tracking-[0.22em] text-muted-light uppercase">
                Horários
              </h3>
              <dl className="mt-5 border-t border-line">
                {site.hours.map((slot) => (
                  <div
                    key={slot.days}
                    className="flex items-baseline justify-between gap-6 border-b border-line py-3.5"
                  >
                    <dt className="text-[0.94rem] text-muted">{slot.days}</dt>
                    <dd className="font-heading text-[0.94rem] font-extrabold text-space tabular-nums">
                      {slot.time}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[0.78rem] leading-relaxed text-muted-light">
                Confirme o horário do dia pelo WhatsApp em feriados.
              </p>
            </div>
          </ScrollReveal>

          <div className="relative min-h-[24rem] overflow-hidden rounded-xl border border-line lg:min-h-full">
            <iframe
              title={`Mapa com a localização da ${site.name}`}
              src="https://www.google.com/maps?q=Avenida%20Capit%C3%A3o%20Casa%2C%201399%2C%20S%C3%A3o%20Bernardo%20do%20Campo%2C%20SP&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full"
              style={{ border: 0 }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
