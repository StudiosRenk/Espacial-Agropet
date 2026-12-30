"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { nav, site } from "@/data/site";

/**
 * Header transparente sobre a hero, que vira uma barra de vidro assim que a
 * página sai da primeira dobra.
 *
 * A troca de estado é uma classe só — o header não é remontado, então o logo
 * não pisca. O sublinhado dos links cresce da esquerda no hover e fica cheio
 * no item ativo, apontado pelo IntersectionObserver das seções.
 */
export default function Header() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isSolid = solid || !isHome;

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Marca no menu a seção que está ocupando o meio da tela.
  useEffect(() => {
    if (!isHome) return;
    const ids = nav.map((item) => item.href.replace("#", ""));
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(`#${visible.target.id}`);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [isHome]);

  // Fecha no Esc e ao trocar para o layout desktop.
  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const desktop = window.matchMedia("(min-width: 1280px)");
    const onResize = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", onResize);
    window.addEventListener("keydown", onKey);

    return () => {
      desktop.removeEventListener("change", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[65] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isSolid
          ? "border-b border-line/80 bg-white/94 py-2.5 shadow-[0_10px_40px_-24px_rgba(42,27,74,0.5)] backdrop-blur-xl"
          : "border-b border-transparent bg-transparent py-5"
      }`}
    >
      <div className="shell flex items-center justify-between gap-6">
        <Logo size={isSolid ? 46 : 56} className="transition-all duration-500" />

        <nav aria-label="Navegação principal" className="hidden xl:block">
          <ul className="flex items-center gap-6 2xl:gap-9">
            {nav.map((item) => (
              <li key={item.href}>
                <a
                  href={`/${item.href}`}
                  aria-current={active === item.href ? "true" : undefined}
                  className="group relative block py-1 font-heading text-[0.88rem] font-bold text-space transition-colors duration-300 hover:text-grape"
                >
                  {item.label}
                  <span
                    className={`absolute -bottom-0.5 left-0 h-[2px] w-full origin-left bg-flare transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 ${
                      active === item.href ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={site.phone.href}
            className="hidden font-heading text-[0.88rem] font-bold text-space transition-colors duration-300 hover:text-grape 2xl:block"
          >
            {site.phone.label}
          </a>

          <a
            href={site.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary btn-sm hidden sm:inline-flex"
          >
            Falar no WhatsApp
          </a>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-space/15 bg-white/70 text-space backdrop-blur transition-colors duration-300 hover:border-space/40 xl:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Painel do celular: desliza de cima, sem cobrir o header */}
      <div
        id="menu-mobile"
        inert={!open}
        aria-hidden={!open}
        className={`transition-[max-height,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] xl:hidden ${
          open ? "max-h-[calc(100dvh-5rem)] overflow-y-auto opacity-100" : "max-h-0 overflow-hidden opacity-0"
        }`}
      >
        <nav
          aria-label="Navegação principal (celular)"
          className="shell border-t border-line bg-white/95 py-6 backdrop-blur-xl"
        >
          <ul className="flex flex-col">
            {nav.map((item) => (
              <li key={item.href} className="border-b border-line/70 last:border-0">
                <a
                  href={`/${item.href}`}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-4 py-4 font-heading text-xl font-extrabold text-space"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <a
            href={site.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="btn btn-primary mt-6 w-full"
          >
            Falar no WhatsApp
          </a>
        </nav>
      </div>
    </header>
  );
}
