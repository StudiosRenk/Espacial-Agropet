import Image from "next/image";
import { brands } from "@/data/brands";

/**
 * Marcas que a loja trabalha, em faixa contínua.
 *
 * A lista é duplicada e o trilho anda -50%: quando a segunda cópia alcança o
 * lugar da primeira, o loop reinicia sem salto. Para o ponto de emenda cair
 * exato, o espaçamento vive DENTRO de cada item — com `gap` no trilho sobra
 * um vão a menos que itens e a emenda pula.
 *
 * Anima só `transform`, então roda na GPU; `prefers-reduced-motion` congela
 * pelo reset global. Duas faixas em sentidos opostos: a de baixo mais lenta,
 * o que dá profundidade sem precisar de mais nada.
 */

function BrandItem({ brand }: { brand: (typeof brands)[number] }) {
  return (
    <span className="flex shrink-0 items-center pr-14">
      {brand.logo ? (
        <Image
          src={brand.logo}
          alt={`${brand.name} — ${brand.segment}`}
          width={190}
          height={64}
          className="h-9 w-auto object-contain sm:h-11"
        />
      ) : (
        /*
          Sem arquivo oficial: o nome vira wordmark na cor da marca. Fica
          coerente ao lado das logos reais e sai de cena sozinho quando o
          arquivo chegar.
        */
        <span
          className="font-heading text-[1.35rem] font-extrabold tracking-[-0.02em] whitespace-nowrap sm:text-[1.6rem]"
          style={{ color: brand.color }}
        >
          {brand.name}
        </span>
      )}
    </span>
  );
}

export default function Brands() {
  const half = Math.ceil(brands.length / 2);
  const rows = [brands.slice(0, half), brands.slice(half)];

  return (
    <section className="border-y border-line bg-white py-16 lg:py-20">
      <div className="shell">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 className="font-heading text-[1.5rem] font-bold text-space lg:text-[1.75rem]">
            Marcas que trabalhamos
          </h2>
          <p className="text-[0.95rem] text-muted">
            Ração, petisco e acessório para cães, gatos, aves e peixes
          </p>
        </div>
      </div>

      <div className="edge-fade mt-10 space-y-7 lg:mt-12 lg:space-y-9">
        {rows.map((row, index) => {
          const track = [...row, ...row];

          return (
            <div key={index} className="group flex overflow-hidden">
              <div
                className="flex shrink-0 items-center will-change-transform group-hover:[animation-play-state:paused]"
                style={{
                  animation: `${index === 0 ? "drift" : "drift-back"} ${
                    index === 0 ? 46 : 58
                  }s linear infinite`,
                }}
              >
                {track.map((brand, position) => (
                  <BrandItem key={`${brand.name}-${position}`} brand={brand} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
