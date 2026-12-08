import AdocaoPreview from "../sections/AdocaoPreview";
import amorAnimaisGif from "../assets/amor-de-animais-de-estimacao.gif";
import bichoEstimacaoGif from "../assets/bicho-de-estimacao.gif";
import ComoUtilizamos from "../sections/ComoUtilizamos";
import Contato from "../sections/Contato";
import doacaoGif from "../assets/doacao.gif";
import Hero from "../sections/Hero";
import Objetivos from "../sections/Objetivos";
import QuemSomos from "../sections/QuemSomos";
import Trabalhos from "../sections/Trabalhos";
import RevealOnScroll from "../components/RevealOnScroll";
import { routes } from "../lib/routes";
import { Link } from "react-router";

const caminhosDeAjuda = [
  {
    href: routes.animals,
    titulo: "Adote um animal",
    descricao: "Conheça os animais que estão esperando por um lar.",
    imagem: bichoEstimacaoGif,
    alt: "Duas pessoas unidas por um coração",
  },
  {
    href: routes.donation,
    titulo: "Faça uma doação",
    descricao: "Ajude a manter os cuidados com cães e gatos resgatados.",
    imagem: doacaoGif,
    alt: "Caixa de doações com um coração",
  },
  {
    href: routes.volunteer,
    titulo: "Seja voluntário",
    descricao: "Ofereça seu tempo e participe do trabalho da Patinhas Unidas.",
    imagem: amorAnimaisGif,
    alt: "Protetora acompanhada por um gato e um cachorro",
  },
];

export default function Home() {
  return (
    <>
      <Hero />
      <section aria-labelledby="ajude-patinhas-titulo" className="bg-creme py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 id="ajude-patinhas-titulo" className="heading-section mb-8 text-center">
            Você pode fazer parte dessa história
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {caminhosDeAjuda.map((caminho) => (
              <Link
                key={caminho.href}
                to={caminho.href}
                className="group flex h-full flex-col items-center rounded-2xl border border-marrom/10 bg-branco p-6 text-center transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracota focus-visible:ring-offset-2"
              >
                <img src={caminho.imagem} alt={caminho.alt} className="mb-4 h-32 w-32 object-contain" />
                <h3 className="heading-card transition group-hover:text-terracota">{caminho.titulo}</h3>
                <p className="body-card mt-2">{caminho.descricao}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <RevealOnScroll><QuemSomos /></RevealOnScroll>
      <RevealOnScroll><Trabalhos /></RevealOnScroll>
      <RevealOnScroll><Objetivos /></RevealOnScroll>
      <RevealOnScroll><AdocaoPreview /></RevealOnScroll>
      <RevealOnScroll><ComoUtilizamos /></RevealOnScroll>
      <RevealOnScroll><Contato /></RevealOnScroll>
    </>
  );
}
