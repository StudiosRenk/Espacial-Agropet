"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/components/motion/gsap";
import WordReveal from "@/components/motion/WordReveal";
import { site } from "@/data/site";

/**
 * Taxi Dog e entregas.
 *
 * A rota é um traço SVG que se desenha conforme a seção sobe, com o ícone
 * andando por cima dela. É o único lugar da página com animação amarrada ao
 * scroll ponto a ponto — usada onde significa alguma coisa (um trajeto), não
 * como enfeite.
 */
export default function Delivery() {
  const rootRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion()) return;

    const path = el.querySelector<SVGPathElement>("[data-route]");
    const marker = el.querySelector<SVGGElement>("[data-marker]");
    if (!path) return;

    const ctx = gsap.context(() => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top 78%",
          end: "bottom 68%",
          scrub: 0.7,
        },
      });

      timeline.to(path, { strokeDashoffset: 0, ease: "none" }, 0);

      if (marker) {
        // O marcador anda sobre a mesma curva: amostramos o ponto do path em
        // cada progresso, em vez de chutar um translate paralelo.
        const proxy = { progress: 0 };
        timeline.to(
          proxy,
          {
            progress: 1,
            ease: "none",
            onUpdate: () => {
              const point = path.getPointAtLength(length * proxy.progress);
              gsap.set(marker, { x: point.x, y: point.y });
            },
          },
          0,
        );
      }
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      className="relative overflow-hidden bg-white py-24 lg:py-28"
    >
      <div className="shell">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <div>
            <WordReveal
              as="h2"
              text="Você não precisa sair de casa"
              className="display-2 block text-space"
            />
            <p className="mt-6 max-w-lg text-[1.05rem] leading-relaxed text-muted">
              Buscamos o seu pet para o banho e levamos de volta. Ração, remédio
              e o que mais faltar chegam na sua porta, aqui na região do{" "}
              {site.address.district}.
            </p>

            {/*
              Três passos numerados: quem nunca usou Taxi Dog precisa saber que
              não tem burocracia. Fricção percebida é o que faz a pessoa
              desistir antes de mandar a primeira mensagem.
            */}
            <ol className="mt-10 border-t border-line">
              {[
                {
                  title: "Você chama no WhatsApp",
                  text: "Diz o que precisa e o seu endereço. A gente confirma o horário na hora.",
                },
                {
                  title: "A gente busca ou separa",
                  text: "Passamos para pegar o pet, ou separamos a ração e os itens do pedido.",
                },
                {
                  title: "Entregamos de volta",
                  text: "O pet volta limpo para casa e a compra chega na sua porta no dia combinado.",
                },
              ].map((step, index) => (
                <li
                  key={step.title}
                  className="flex gap-5 border-b border-line py-5"
                >
                  <span className="font-heading text-[0.8rem] font-bold text-grape tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-heading text-[1.02rem] font-bold text-space">
                      {step.title}
                    </h3>
                    <p className="mt-1 max-w-md text-[0.9rem] leading-relaxed text-muted">
                      {step.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <a
              href={`${site.whatsapp.href}?text=${encodeURIComponent(
                "Olá! Quero saber sobre o Taxi Dog e a entrega na minha região.",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-9"
            >
              Pedir pelo WhatsApp
            </a>
          </div>

          {/* Rota */}
          <div className="relative">
            <svg
              viewBox="0 0 520 300"
              className="h-auto w-full overflow-visible"
              aria-hidden
            >
              <defs>
                <linearGradient id="rota" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#7b3fa8" />
                  <stop offset="55%" stopColor="#f5891f" />
                  <stop offset="100%" stopColor="#ffc814" />
                </linearGradient>
              </defs>

              {/* traço apagado por baixo: dá a leitura do percurso inteiro */}
              <path
                d="M40,240 C120,240 120,120 210,120 C300,120 300,220 380,220 C440,220 460,150 480,60"
                fill="none"
                stroke="#e2eaf0"
                strokeWidth="3"
                strokeLinecap="round"
              />

              <path
                data-route
                d="M40,240 C120,240 120,120 210,120 C300,120 300,220 380,220 C440,220 460,150 480,60"
                fill="none"
                stroke="url(#rota)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* origem e destino */}
              <circle cx="40" cy="240" r="7" fill="#7b3fa8" />
              <circle cx="40" cy="240" r="14" fill="#7b3fa8" opacity="0.16" />
              <circle cx="480" cy="60" r="7" fill="#ffc814" />
              <circle cx="480" cy="60" r="14" fill="#ffc814" opacity="0.22" />

              <g data-marker>
                <circle r="17" fill="#2a1b4a" />
                <g transform="translate(-9,-9)" stroke="#ffc814" strokeWidth="1.7" fill="none">
                  {/* patinha simplificada, desenhada no viewBox de 18px */}
                  <circle cx="5" cy="5.5" r="2.1" fill="#ffc814" stroke="none" />
                  <circle cx="9" cy="4" r="2.1" fill="#ffc814" stroke="none" />
                  <circle cx="13" cy="5.5" r="2.1" fill="#ffc814" stroke="none" />
                  <path
                    d="M9 8.4c2.6 0 4.6 1.9 4.6 4.1 0 1.6-1.2 2.6-2.8 2.6-.8 0-1.2-.3-1.8-.3s-1 .3-1.8.3c-1.6 0-2.8-1-2.8-2.6 0-2.2 2-4.1 4.6-4.1Z"
                    fill="#ffc814"
                    stroke="none"
                  />
                </g>
              </g>

              <text
                x="40"
                y="272"
                textAnchor="middle"
                className="font-heading"
                fontSize="12"
                fontWeight="700"
                fill="#5f5a72"
              >
                Loja
              </text>
              <text
                x="480"
                y="34"
                textAnchor="middle"
                className="font-heading"
                fontSize="12"
                fontWeight="700"
                fill="#5f5a72"
              >
                Sua casa
              </text>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
