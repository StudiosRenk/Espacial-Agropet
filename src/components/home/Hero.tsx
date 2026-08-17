"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import WordReveal from "@/components/motion/WordReveal";
import { gsap, prefersReducedMotion } from "@/components/motion/gsap";
import { site } from "@/data/site";

/**
 * Primeira dobra: a arte aprovada ocupa a tela inteira e o texto entra por
 * cima como texto de verdade — não como pixel dentro do JPG.
 *
 * A arte original vinha com o título e o botão desenhados; a versão em
 * public/images/hero.jpg teve esse bloco removido para abrir espaço ao texto
 * ao vivo, que é o que responde a tamanho de tela, leitor de tela e busca.
 */
export default function Hero() {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      /*
        Abertura da arte: só opacidade, nunca escala.

        Um zoom de 1,08 num container de 900px joga 36px da ilustração para
        fora do `overflow-hidden` — e os 36px de baixo são exatamente as nuvens
        que precisam encostar na seção seguinte. Enquanto o zoom não termina (e
        se o visitante rolar antes, ele nunca termina no lugar certo), a emenda
        aparece aberta.
      */
      gsap.fromTo(
        "[data-hero-art]",
        { opacity: 0 },
        { opacity: 1, duration: 1.2, ease: "power2.out" },
      );

      gsap.fromTo(
        "[data-hero-fade]",
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          stagger: 0.12,
          delay: 0.55,
        },
      );

      /*
        Saída: só o TEXTO se move.

        A arte fica travada de propósito. As nuvens brancas do rodapé da
        ilustração precisam encostar na seção branca seguinte para as duas
        parecerem um desenho só; qualquer parallax vertical aqui desce a arte
        dentro do `overflow-hidden` e é justamente essa faixa de nuvem que some
        — a emenda se abre exatamente quando o visitante rola até ela.
      */
      gsap
        .timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        })
        .to("[data-hero-copy]", { y: -70, opacity: 0.15, ease: "none" }, 0);
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      /*
        `isolate` é obrigatório aqui: a arte usa z-index negativo para ficar
        atrás do texto, e sem um stacking context próprio esse -10 sobe até a
        raiz e some ATRÁS do próprio fundo da seção.
      */
      /*
        No celular o recorte aproxima o cachorro e ele ocupa o meio da tela; o
        padding inferior alto empurra o texto para cima e deixa a parte de
        baixo só para a arte, em vez de escrever por cima do bicho.
      */
      className="relative isolate flex min-h-[100svh] flex-col justify-start overflow-hidden bg-sky pt-26 pb-[24vh] sm:pb-[28vh] lg:justify-center lg:pt-24 lg:pb-10"
    >
      {/* Arte */}
      <div data-hero-art className="hero-art-fade absolute inset-0 -z-10">
        <Image
          src="/images/hero.jpg"
          alt="Golden retriever sorrindo com bandana de patinhas, entre nuvens"
          fill
          priority
          sizes="100vw"
          /*
            No celular a arte entra INTEIRA na base (`contain`): o azul do
            papel é o mesmo `bg-sky` da seção, então a moldura que sobra em
            cima não tem emenda — parece que a ilustração continua. É melhor do
            que ampliar o recorte e escrever por cima do focinho do cachorro.
            Em tela larga volta ao `cover`, como na arte aprovada.
          */
          className="object-contain object-bottom lg:object-cover lg:object-[center_bottom]"
        />
        {/*
          Véu de legibilidade sob a coluna de texto do desktop (no celular o
          texto cai sobre o azul liso e não precisa de nada por baixo).

          A máscara vertical apaga o véu no terço inferior: sem ela, o azul
          translúcido pinta por cima das nuvens brancas do rodapé da arte e a
          emenda com a seção branca seguinte se perde justamente do lado
          esquerdo, onde o véu é mais denso.
        */}
        <div
          className="absolute inset-0 hidden bg-gradient-to-r from-sky/95 via-sky/55 via-50% to-transparent lg:block"
          style={{
            maskImage: "linear-gradient(to top, transparent 0, #000 26%)",
            WebkitMaskImage: "linear-gradient(to top, transparent 0, #000 26%)",
          }}
        />
      </div>

      <div className="shell relative">
        <div data-hero-copy className="max-w-xl lg:max-w-2xl">
          <h1 className="display-1 text-space">
            <WordReveal
              text="Mais amor,"
              onScroll={false}
              delay={0.15}
              className="block"
            />
            <WordReveal
              text="mais cuidado,"
              onScroll={false}
              delay={0.3}
              className="block"
            />
            <WordReveal
              text="mais pet."
              onScroll={false}
              delay={0.45}
              highlight={["pet."]}
              className="block"
            />
          </h1>

          <p
            data-hero-fade
            className="mt-7 max-w-lg text-[1.06rem] leading-relaxed text-space/75 sm:text-[1.15rem]"
          >
            Clínica veterinária, banho e tosa, farmácia, pet shop e agropecuária
            no {site.address.district}, em {site.address.city}. Consulta, banho
            e ração resolvidos numa visita só — ou sem sair de casa.
          </p>

          {/*
            O WhatsApp é a ação principal, não a secundária: é por ali que a
            loja agenda, tira dúvida e fecha pedido. "Ver departamentos" fica
            como saída para quem ainda está decidindo.
          */}
          <div
            data-hero-fade
            className="mt-9 flex flex-col items-stretch gap-3.5 sm:flex-row sm:items-center"
          >
            <a
              href={`${site.whatsapp.href}?text=${encodeURIComponent(
                "Olá! Vim pelo site e gostaria de agendar um atendimento.",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Agendar pelo WhatsApp
            </a>
            <a
              href="#servicos"
              className="btn btn-ghost bg-white/45 backdrop-blur-sm sm:bg-transparent sm:backdrop-blur-none"
            >
              Ver departamentos
            </a>
          </div>

          {/*
            Os números que ficavam aqui subiram para a barra de confiança, na
            seção seguinte: repetidos nos dois lugares, disputavam atenção com
            o CTA e ainda empurravam o texto para cima das nuvens.
          */}
        </div>
      </div>

    </section>
  );
}
