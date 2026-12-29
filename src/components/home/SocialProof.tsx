"use client";

import WordReveal from "@/components/motion/WordReveal";
import ScrollReveal from "@/components/motion/ScrollReveal";
import { site, stats } from "@/data/site";

/** Prova social baseada nos dados cadastrados, sem avaliações fictícias. */
export default function SocialProof() {
  const channels = [
    {
      network: "Instagram",
      label: site.social.instagramHandle,
      note: "Acompanhe nossas novidades",
      href: site.social.instagram,
    },
    {
      network: "Facebook",
      label: site.social.facebookHandle,
      note: "Conheça nosso perfil",
      href: site.social.facebook,
    },
    {
      network: "YouTube",
      label: site.social.youtubeHandle,
      note: "Bastidores da loja",
      href: site.social.youtube,
    },
  ];

  return (
    <section
      id="avaliacoes"
      className="relative overflow-hidden border-y border-line bg-cloud py-24 lg:py-28"
    >
      <div className="shell relative">
        {/* Número-âncora: o percentual manda na seção inteira */}
        <div className="grid items-end gap-10 lg:grid-cols-[auto_1fr] lg:gap-16">
          <div>
            <div className="flex items-start gap-2">
              <span className="font-heading text-[clamp(4rem,9vw,7rem)] leading-[0.85] font-bold tracking-[-0.03em] text-space tabular-nums">{stats.googleRating.toFixed(1).replace(".", ",")}</span>
              <span className="mt-2 font-heading text-3xl font-bold text-grape lg:text-4xl">
                /5
              </span>
            </div>
          </div>

          <div className="pb-3">
            <WordReveal
              as="h2"
              text="Nossa reputação no Google"
              className="display-3 block max-w-xl text-space"
            />
            <p className="mt-5 text-[0.92rem] text-space/65">
              {stats.googleReviews} avaliações no Google · consulta em 29/12/2026
            </p>
            <a href={site.address.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ink mt-6">Ver avaliações no Google</a>
          </div>
        </div>
        {/* Canais — onde a reputação pode ser conferida */}
        <ScrollReveal
          className="mt-16 grid gap-px overflow-hidden border-t border-space/12 sm:grid-cols-3"
          y={20}
        >
          {channels.map((channel) => (
            <a
              key={channel.href}
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group block border-b border-space/12 py-6 sm:border-b-0 sm:px-7 sm:first:pl-0 sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:border-space/12"
            >
              <span className="block font-heading text-[0.66rem] font-bold tracking-[0.2em] text-muted-light uppercase">
                {channel.network}
              </span>
              <span className="mt-1.5 block truncate font-heading text-[1rem] font-bold text-space transition-colors duration-300 group-hover:text-grape">
                {channel.label}
              </span>
              <span className="mt-0.5 block text-[0.82rem] text-space/55">
                {channel.note}
              </span>
            </a>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
