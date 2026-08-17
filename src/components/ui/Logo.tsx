import Image from "next/image";
import Link from "next/link";
import { site } from "@/data/site";

type Props = {
  /** Lado do símbolo em px. O texto acompanha. */
  size?: number;
  /** Fundo escuro inverte a cor do lettering. */
  invert?: boolean;
  className?: string;
};

/**
 * Símbolo + lettering. O PNG traz o nome desenhado, mas em tamanho pequeno ele
 * fica ilegível — por isso o nome também vai em texto ao lado, e o `alt` da
 * imagem fica vazio para o leitor de tela não ouvir a marca duas vezes.
 */
export default function Logo({ size = 52, invert = false, className }: Props) {
  return (
    <Link
      href="/"
      aria-label={`${site.name} — página inicial`}
      className={`group inline-flex items-center gap-3 ${className ?? ""}`}
    >
      <span
        className="relative shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:rotate-[-4deg]"
        style={{ width: size, height: size }}
      >
        <Image
          src="/images/logo.png"
          alt=""
          fill
          sizes={`${size}px`}
          className="object-contain"
          priority
        />
      </span>
      <span className="leading-none">
        <span
          className={`block font-heading text-[0.62rem] font-extrabold tracking-[0.34em] uppercase ${
            invert ? "text-white/70" : "text-space/55"
          }`}
        >
          Espacial
        </span>
        <span
          className={`mt-1 block font-heading text-[1.16rem] font-extrabold tracking-tight ${
            invert ? "text-white" : "text-space"
          }`}
        >
          Agro Pet
        </span>
      </span>
    </Link>
  );
}
