import Hero from "@/components/home/Hero";
import TrustBar from "@/components/home/TrustBar";
import DepartmentBand from "@/components/home/DepartmentBand";
import Brands from "@/components/home/Brands";
import Delivery from "@/components/home/Delivery";
import SocialProof from "@/components/home/SocialProof";
import Faq from "@/components/home/Faq";
import Location from "@/components/home/Location";
import FinalCTA from "@/components/home/FinalCTA";
import { services } from "@/data/services";

/**
 * Ordem da página, montada para conversão e não para catálogo.
 *
 * 1. Hero — promessa e a ação principal (WhatsApp) na primeira tela.
 * 2. Barra de confiança — os quatro fatos que respondem "dá para confiar?"
 *    antes que o visitante decida rolar.
 * 3. Os sete departamentos, um por faixa, com a arte alternando de lado. Cada
 *    faixa tem o próprio botão: quem se decide na clínica não vai rolar até o
 *    rodapé para achar onde clicar.
 * 4. Marcas — reconhecimento emprestado: ver Royal Canin e Purina na faixa diz
 *    "aqui tem o que você já compra" sem precisar afirmar nada.
 * 5. Entregas — remove a objeção "não tenho como ir até aí".
 * 6. Prova social e 7. Dúvidas — as últimas travas antes do contato.
 * 8. Localização e 9. CTA final — para quem decidiu ir ou chamar.
 *
 * A hero termina nas nuvens brancas da própria arte e a barra de confiança
 * começa em branco puro: as duas se emendam sem aresta. Nada com fundo
 * colorido pode entrar entre elas.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />

      <div id="servicos">
        {services.map((service, index) => (
          <DepartmentBand key={service.slug} service={service} first={index === 0} />
        ))}
      </div>

      <Brands />
      <Delivery />
      <SocialProof />
      <Faq />
      <Location />
      <FinalCTA />
    </>
  );
}
