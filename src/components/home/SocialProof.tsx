"use client";

import { useEffect, useRef } from "react";
import CountUp from "@/components/motion/CountUp";
import WordReveal from "@/components/motion/WordReveal";
import ScrollReveal from "@/components/motion/ScrollReveal";
import { gsap, prefersReducedMotion } from "@/components/motion/gsap";
import { site, stats } from "@/data/site";
import { testimonials } from "@/data/testimonials";

/**
 * Prova social.
 *
 * O número que sustenta a seção é real (96% de recomendação em 11 avaliações,
 * ficha do Facebook). Os depoimentos vêm de `data/testimonials.ts` e HOJE são
 * exemplos de redação — trocar pelos textos reais antes de publicar; o arquivo
 * explica o porquê.
 *
 * O trilho de citações desliza em x conforme a seção atravessa a viewport, sem
 * prender o scroll: pin em página institucional dá sensação de travamento, e o
 * ganho aqui não paga o custo.
 */
export default function SocialProof() {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion()) return;

    const track = el.querySelector<HTMLElement>("[data-track]");
    if (!track) return;

    const ctx = gsap.context(() => {
      /*
        Só no desktop. No celular o trilho é um carrossel de arrastar (overflow
        nativo com snap): amarrar quatro depoimentos largos ao scroll vertical
        de uma tela estreita faz o texto voar antes de ser lido.
      */
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        // Desliza apenas o que sobra da largura — se o trilho couber inteiro,
        // a animação simplesmente não acontece.
        const overflow = () => Math.max(0, track.scrollWidth - track.clientWidth);
        if (overflow() === 0) return;

        gsap.fromTo(
          track,
          { x: 0 },
          {
            x: () => -overflow(),
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 62%",
              // Termina antes de a seção sair: o último depoimento fica parado
              // e legível por um tempo, em vez de passar reto.
              end: "bottom 75%",
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  const channels = [
    {
      network: "Instagram",
      label: site.social.instagramHandle,
      note: `${stats.followers} seguidores`,
      href: site.social.instagram,
    },
    {
      network: "Facebook",
      label: site.social.facebookHandle,
      note: `${stats.recommendation}% recomendam`,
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
      ref={rootRef}
      className="relative overflow-hidden border-y border-line bg-cloud py-24 lg:py-28"
    >
      <div className="shell relative">
        {/* Número-âncora: o percentual manda na seção inteira */}
        <div className="grid items-end gap-10 lg:grid-cols-[auto_1fr] lg:gap-16">
          <div>
            <div className="flex items-start gap-2">
              <CountUp
                to={stats.recommendation}
                className="font-heading text-[clamp(4rem,9vw,7rem)] leading-[0.85] font-bold tracking-[-0.03em] text-space tabular-nums"
              />
              <span className="mt-2 font-heading text-3xl font-bold text-grape lg:text-4xl">
                %
              </span>
            </div>
          </div>

          <div className="pb-3">
            <WordReveal
              as="h2"
              text="dos clientes recomendam a Espacial Agro Pet"
              className="display-3 block max-w-xl text-space"
            />
            <p className="mt-5 text-[0.92rem] text-space/65">
              {stats.reviews} avaliações no Facebook · {stats.followers} seguidores
            </p>
          </div>
        </div>

        {/* Citações */}
        <div
          // Celular: rolagem horizontal com encaixe, sangrando até a borda da
          // tela. Desktop: sem barra, quem move o trilho é o scroll da página.
          className="edge-fade -mx-6 mt-16 snap-x snap-mandatory overflow-x-auto px-6 pb-2 [scrollbar-width:none] lg:mx-0 lg:mt-20 lg:overflow-hidden lg:px-0"
        >
          <div data-track className="flex gap-6 will-change-transform">
            {testimonials.map((testimonial) => (
              <figure
                key={testimonial.quote}
                className="flex w-[min(80vw,24rem)] shrink-0 snap-start flex-col justify-between border-t border-space/20 pt-6"
              >
                <blockquote className="text-[1.02rem] leading-[1.6] text-space/85">
                  {testimonial.quote}
                </blockquote>
                <figcaption className="mt-6 text-[0.82rem] text-space/60">
                  <span className="font-heading font-bold text-space">
                    {testimonial.author}
                  </span>
                  <span className="mx-2 opacity-40">/</span>
                  {testimonial.context}
                </figcaption>
              </figure>
            ))}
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
