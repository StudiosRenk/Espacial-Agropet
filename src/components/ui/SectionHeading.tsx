import type { ReactNode } from "react";
import WordReveal from "@/components/motion/WordReveal";

type Props = {
  title: string;
  /** Palavras do título que recebem a cor de acento. */
  highlight?: string[];
  lead?: ReactNode;
  /** Fundo escuro: inverte os neutros. */
  invert?: boolean;
  align?: "left" | "center";
  className?: string;
};

/**
 * Abertura de seção — o mesmo desenho em toda a página: título que sobe
 * palavra a palavra e uma linha de apoio estreita.
 *
 * Não existe rótulo acima do título. Aquela etiqueta em caixa-alta é muleta de
 * template: se o título precisa de uma legenda para dizer do que a seção
 * trata, o problema está no título.
 */
export default function SectionHeading({
  title,
  highlight = [],
  lead,
  invert = false,
  align = "left",
  className,
}: Props) {
  const centered = align === "center";

  return (
    <div
      className={`${centered ? "mx-auto max-w-3xl text-center" : "max-w-3xl"} ${className ?? ""}`}
    >
      <WordReveal
        as="h2"
        text={title}
        highlight={highlight}
        className={`display-2 block ${invert ? "text-white" : "text-space"}`}
      />

      {lead ? (
        <p
          className={`mt-6 text-[1.05rem] leading-relaxed ${
            invert ? "text-white/70" : "text-muted"
          } ${centered ? "mx-auto max-w-2xl" : "max-w-2xl"}`}
        >
          {lead}
        </p>
      ) : null}
    </div>
  );
}
