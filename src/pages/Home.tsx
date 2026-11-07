import AdocaoPreview from "../sections/AdocaoPreview";
import ComoUtilizamos from "../sections/ComoUtilizamos";
import Contato from "../sections/Contato";
import Hero from "../sections/Hero";
import Objetivos from "../sections/Objetivos";
import QuemSomos from "../sections/QuemSomos";
import Trabalhos from "../sections/Trabalhos";

export default function Home() {
  return (
    <>
      <Hero />
      <QuemSomos />
      <Objetivos />
      <Trabalhos />
      <AdocaoPreview />
      <ComoUtilizamos />
      <Contato />
    </>
  );
}
