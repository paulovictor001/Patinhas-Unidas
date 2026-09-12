import AnimalCard from "../components/AnimalCard";
import SectionHeading from "../components/SectionHeading";
import { animais, contato } from "../data/content";

export default function Adocao() {
  return (
    <section id="adocao" className="scroll-mt-20 bg-creme">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <SectionHeading
          eyebrow="Adoção"
          title="Animais disponíveis para adoção"
          description="Conheça os animais do nosso espaço. O contato inicial é pelo Instagram ou WhatsApp, com análise do interessado e Termo de Adoção Responsável."
        />
        <div className="mx-auto grid max-w-4xl gap-8 sm:grid-cols-2">
          {animais.map((animal) => (
            <AnimalCard key={animal.id} animal={animal} />
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-2xl text-center text-xs text-preto/50">
          Dados e fotos fictícios para validação do layout. Adoção para maiores de
          18 anos, mediante análise. Fale com a gente:{" "}
          <a
            href={contato.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="font-bold text-terracota hover:underline"
          >
            {contato.instagramLabel}
          </a>
        </p>
      </div>
    </section>
  );
}
