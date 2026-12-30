import Logo from "@/components/ui/Logo";
import { nav, site } from "@/data/site";
import { services } from "@/data/services";

/* Links de texto, não botões com pictograma: o nome da rede é mais claro e não
   enche o rodapé de figurinhas. */
const socials = [
  { href: site.social.instagram, label: "Instagram" },
  { href: site.social.facebook, label: "Facebook" },
  { href: site.social.youtube, label: "YouTube" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-cloud">
      <div className="shell py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr_1fr] lg:gap-16">
          <div>
            <Logo size={56} />
            <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-muted">
              Clínica veterinária, banho e tosa, pet shop, farmácia, aquarismo,
              pesca e agropecuária no {site.address.district}, em{" "}
              {site.address.city}.
            </p>

            <ul className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-heading text-[0.88rem] font-bold text-space underline decoration-line underline-offset-4 transition-colors duration-300 hover:text-grape hover:decoration-grape/60"
                  >
                    {social.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Rodapé — navegação">
            <h2 className="font-heading text-[0.68rem] font-extrabold tracking-[0.22em] text-muted-light uppercase">
              Navegar
            </h2>
            <ul className="mt-5 space-y-3">
              {nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={`/${item.href}`}
                    className="text-[0.95rem] text-muted transition-colors duration-300 hover:text-grape"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-heading text-[0.68rem] font-extrabold tracking-[0.22em] text-muted-light uppercase">
              Atendimento
            </h2>
            <ul className="mt-5 space-y-3">
              {services.map((service) => (
                <li key={service.slug} className="text-[0.95rem] text-muted">
                  {service.name}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t border-line pt-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-x-7 gap-y-2 text-[0.88rem] text-muted">
            <a
              href={site.address.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors duration-300 hover:text-grape"
            >
              {site.address.street}, {site.address.city} — {site.address.state}
            </a>
            <a
              href={site.phone.href}
              className="transition-colors duration-300 hover:text-grape"
            >
              {site.phone.label}
            </a>
            <a
              href={site.whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors duration-300 hover:text-grape"
            >
              WhatsApp {site.whatsapp.label}
            </a>
          </div>

          <p className="text-[0.8rem] text-muted-light">
            © {year} {site.legalName}. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
