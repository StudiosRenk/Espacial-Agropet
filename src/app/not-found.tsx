import Link from "next/link";
import type { Metadata } from "next";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Página não encontrada",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="night relative flex min-h-[80svh] items-center overflow-hidden py-28">
      <div className="shell relative text-center">
        <h1 className="display-2 mx-auto max-w-2xl text-white">
          Essa página se perdeu no espaço
        </h1>
        <p className="mx-auto mt-6 max-w-md text-[1.02rem] leading-relaxed text-white/65">
          O endereço que você abriu não existe mais. Volte para o início ou fale
          com a gente no WhatsApp.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
          <Link href="/" className="btn btn-invert">
            Voltar ao início
          </Link>
          <a
            href={site.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-light"
          >
            Falar no WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
