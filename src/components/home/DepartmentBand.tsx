import Image from "next/image";
import WordReveal from "@/components/motion/WordReveal";
import ScrollReveal from "@/components/motion/ScrollReveal";
import { site } from "@/data/site";
import type { Service } from "@/data/services";

type Props = {
  service: Service;
  /** A primeira faixa carrega a imagem com prioridade e ancora o menu. */
  first?: boolean;
};

/**
 * Uma faixa por departamento, no formato da hero: a arte ocupa a seção inteira
 * e o texto entra no lado que a ilustração deixou livre.
 *
 * O lado vem de `service.side` (onde está a ARTE) e o texto vai para o oposto.
 * Como as imagens foram desenhadas alternando o lado, a página inteira faz um
 * zigue-zague — é a ordem de `data/services.ts` que garante isso.
 *
 * No desktop a imagem cobre a faixa (`object-cover`); no celular esse recorte
 * cortaria justamente o produto, então ela entra inteira (`object-contain`)
 * acima do texto, aproveitando que o fundo da arte é branco como a seção.
 */
export default function DepartmentBand({ service, first = false }: Props) {
  const artOnLeft = service.side === "left";

  return (
    <section
      id={service.slug}
      className="relative overflow-hidden bg-white"
      style={{ backgroundColor: service.tint }}
    >
      {/*
        Arte. No celular a faixa é recortada em 5:4 e ancorada no lado onde o
        produto está — mostrar a imagem inteira ali deixaria metade da tela com
        o espaço vazio que existe só para o texto no desktop, e o produto
        sairia do tamanho de uma miniatura.
      */}
      <div className="relative aspect-[5/4] w-full sm:aspect-[16/9] lg:absolute lg:inset-0 lg:aspect-auto">
        <Image
          src={`/images/departamentos/${service.slug}.jpg`}
          alt={service.alt}
          fill
          priority={first}
          sizes="100vw"
          className={`object-cover sm:object-contain lg:object-cover ${
            artOnLeft ? "object-left lg:object-left" : "object-right lg:object-right"
          }`}
        />
      </div>

      <div className="shell relative">
        <div className="grid lg:min-h-[38rem] lg:grid-cols-2 lg:items-center">
          {/*
            A coluna vazia só existe no desktop, para empurrar o texto para o
            lado livre da arte. No celular o texto vem embaixo, em coluna única.
          */}
          {artOnLeft ? <div className="hidden lg:block" aria-hidden /> : null}

          <ScrollReveal className="py-12 lg:py-20" y={26} stagger={0.09}>
            <WordReveal
              as="h2"
              text={service.headline}
              className="display-3 block max-w-lg text-space"
            />

            <p className="mt-7 max-w-lg text-[1.02rem] leading-relaxed text-muted">
              {service.lead}
            </p>

            <ul className="mt-7 max-w-md border-t border-space/12">
              {service.items.map((item) => (
                <li
                  key={item}
                  className="border-b border-space/12 py-2.5 text-[0.93rem] text-space/80"
                >
                  {item}
                </li>
              ))}
            </ul>

            <a
              href={`${site.whatsapp.href}?text=${encodeURIComponent(
                `Olá! Vim pelo site e quero saber sobre ${service.name.toLowerCase()}.`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary mt-8"
            >
              Falar sobre {service.name.toLowerCase()}
            </a>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
