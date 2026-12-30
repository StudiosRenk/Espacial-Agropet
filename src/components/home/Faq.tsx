"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import WordReveal from "@/components/motion/WordReveal";
import ScrollReveal from "@/components/motion/ScrollReveal";
import { faq } from "@/data/faq";
import { site } from "@/data/site";

/**
 * Perguntas frequentes.
 *
 * As respostas ficam no HTML mesmo fechadas — o acordeão esconde por altura,
 * não por `display:none`. Isso importa duas vezes: o Google lê as sete
 * respostas (elas também vão no `FAQPage` do JSON-LD) e o Ctrl+F do visitante
 * encontra o que ele procura.
 */
export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="perguntas" className="relative bg-cloud py-24 lg:py-28">
      <div className="shell">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <WordReveal
              as="h2"
              text="Perguntas frequentes"
              className="display-2 block text-space"
            />
            <p className="mt-6 max-w-md text-[1.02rem] leading-relaxed text-muted">
              Não encontrou a sua pergunta? Fale com a equipe pelo WhatsApp
              durante o horário de atendimento.
            </p>
            <a
              href={site.whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ink mt-8"
            >
              Tirar uma dúvida
            </a>
          </div>

          <ScrollReveal className="border-t border-line" y={18} stagger={0.05}>
            {faq.map((item, index) => {
              const isOpen = open === index;

              return (
                <div key={item.question} className="border-b border-line">
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      aria-controls={`resposta-${index}`}
                      className="flex w-full items-start justify-between gap-6 py-6 text-left"
                    >
                      <span
                        className={`font-heading text-[1.05rem] font-extrabold transition-colors duration-400 lg:text-[1.15rem] ${
                          isOpen ? "text-grape" : "text-space"
                        }`}
                      >
                        {item.question}
                      </span>
                      <Plus
                        className={`mt-1 h-5 w-5 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isOpen ? "rotate-[135deg] text-grape" : "text-muted-light"
                        }`}
                        strokeWidth={2.2}
                        aria-hidden
                      />
                    </button>
                  </h3>

                  <div
                    id={`resposta-${index}`}
                    aria-hidden={!isOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    {/*
                      grid-rows 0fr→1fr anima altura automática sem medir nada
                      em JS. O filho precisa de overflow-hidden para o texto não
                      vazar durante a transição.
                    */}
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pr-10 pb-7 text-[0.97rem] leading-relaxed text-muted">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
