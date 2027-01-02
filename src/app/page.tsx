import type { Metadata } from "next";
import "@/components/ani/ani.css";
import { archivo } from "@/components/ani/fonte";
import BarraMovel from "@/components/ani/BarraMovel";
import { montarDemo } from "@/components/ani/demo";
import Movimento from "@/components/ani/Movimento";
import Palco3D from "@/components/ani/Palco3D";
import { perguntas } from "@/components/ani/perguntas";
import Abertura from "@/components/ani/secoes/Abertura";
import Assistente from "@/components/ani/secoes/Assistente";
import Evolucao from "@/components/ani/secoes/Evolucao";
import Experiencia from "@/components/ani/secoes/Experiencia";
import Final from "@/components/ani/secoes/Final";
import Jornada from "@/components/ani/secoes/Jornada";
import ParaQuem from "@/components/ani/secoes/ParaQuem";
import Perguntas from "@/components/ani/secoes/Perguntas";
import Pilares from "@/components/ani/secoes/Pilares";
import PlanoAlimentar from "@/components/ani/secoes/PlanoAlimentar";
import Planos from "@/components/ani/secoes/Planos";
import Topo from "@/components/ani/secoes/Topo";
import Unico from "@/components/ani/secoes/Unico";
import { linkAssinar, LUNA_ATIVA, URL_PUBLICA } from "@/lib/config";
import { ofertasDaPagina } from "@/lib/ofertas/buscar";
import { mesesDe, reais } from "@/lib/ofertas/padrao";

// Salvar em /admin/planos atualiza a página na hora; isto é só a rede de segurança.
export const revalidate = 300;

const TITULO = "NutriX | Nutrição personalizada com inteligência artificial";
const DESCRICAO = "Plano alimentar de 7 dias feito para o seu corpo e a sua rotina, com inteligência artificial, trocas de alimentos, check-in semanal e revisão de nutricionista.";

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRICAO,
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "pt_BR", url: "/", siteName: "NutriX", title: TITULO, description: DESCRICAO, images: [{ url: "/landing/og.jpg", width: 1200, height: 630, alt: "NutriX, Adaptive Nutrition Intelligence" }] },
  twitter: { card: "summary_large_image", title: TITULO, description: DESCRICAO, images: ["/landing/og.jpg"] },
};

export default async function Inicio() {
  const ofertas = await ofertasDaPagina();
  const demo = montarDemo();
  const faq = perguntas(ofertas, LUNA_ATIVA);
  const cta = linkAssinar();
  const melhor = [...ofertas].sort((a, b) => a.precoCentavos / mesesDe(a) - b.precoCentavos / mesesDe(b))[0];
  const aPartirDe = melhor ? { valor: reais(Math.round(melhor.precoCentavos / mesesDe(melhor))), plano: melhor.nome.toLowerCase() } : null;

  const dados = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${URL_PUBLICA}/#org`, name: "NutriX", url: URL_PUBLICA, slogan: "Adaptive Nutrition Intelligence", logo: `${URL_PUBLICA}/icon.svg` },
      {
        "@type": "WebApplication",
        name: "NutriX",
        url: URL_PUBLICA,
        applicationCategory: "HealthApplication",
        operatingSystem: "Web",
        inLanguage: "pt-BR",
        description: DESCRICAO,
        publisher: { "@id": `${URL_PUBLICA}/#org` },
        offers: ofertas.map((o) => ({ "@type": "Offer", name: o.nome, price: (o.precoCentavos / 100).toFixed(2), priceCurrency: "BRL" })),
      },
      { "@type": "FAQPage", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.p, acceptedAnswer: { "@type": "Answer", text: x.r } })) },
    ],
  };

  return (
    <div className={`ani ${archivo.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dados).replace(/</g, "\\u003c") }} />
      <a href="#conteudo" className="ani-pular">Ir para o conteúdo</a>
      <Palco3D />
      <Movimento />
      <Topo cta={cta} />
      <main id="conteudo">
        <Abertura cta={cta} metas={demo.metas} />
        <Unico />
        <Jornada demo={demo} />
        <Pilares />
        <Experiencia />
        <PlanoAlimentar refeicoes={demo.refeicoes} />
        <Assistente demo={demo} luna={LUNA_ATIVA} />
        <Evolucao />
        <ParaQuem />
        <Planos ofertas={ofertas} />
        <Perguntas itens={faq} />
        <Final cta={cta} />
      </main>
      <BarraMovel cta={cta} aPartirDe={aPartirDe} />
    </div>
  );
}
