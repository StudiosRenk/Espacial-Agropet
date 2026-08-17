import WordReveal from "@/components/motion/WordReveal";
import { site } from "@/data/site";

/**
 * Fechamento: um pedido só, sem ornamento em volta para competir com ele.
 */
export default function FinalCTA() {
  return (
    <section className="night relative overflow-hidden py-24 lg:py-28">
      <div className="shell relative text-center">
        <WordReveal
          as="h2"
          text="Traga o seu pet. A gente resolve o resto."
          className="display-1 mx-auto block max-w-4xl text-white"
        />

        <p className="mx-auto mt-7 max-w-xl text-[1.05rem] leading-relaxed text-white/65">
          Consulta, vacina, banho, ração ou aquele item da agropecuária que
          ninguém mais tem. Chame no WhatsApp e saia da conversa com o horário
          marcado — ou com a entrega a caminho.
        </p>

        <div className="mt-11 flex flex-wrap items-center justify-center gap-3.5">
          <a
            href={`${site.whatsapp.href}?text=${encodeURIComponent(
              "Olá! Vim pelo site da Espacial Agro Pet e gostaria de um atendimento.",
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-invert"
          >
            Falar no WhatsApp
          </a>
          <a href={site.phone.href} className="btn btn-light">
            Ligar {site.phone.label}
          </a>
        </div>

        <p className="mt-9 font-heading text-[0.72rem] font-bold tracking-[0.2em] text-white/40 uppercase">
          {site.address.street} · {site.address.city}
        </p>
      </div>
    </section>
  );
}
