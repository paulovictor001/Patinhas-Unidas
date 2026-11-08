import { useState, type FormEvent } from "react";
import PageHero from "../components/PageHero";
import { paginaVoluntariado } from "../data/content";
import { useSiteContent, whatsappVoluntariadoUrl } from "../lib/useSiteContent";

const inputClass =
  "w-full rounded-xl border border-marrom/20 bg-branco px-4 py-2.5 text-sm text-preto placeholder:text-preto/40 focus:border-terracota focus:outline-none focus:ring-2 focus:ring-terracota/20";

const labelClass = "mb-1.5 block text-sm font-bold text-preto";

function PawIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <ellipse cx="12" cy="16.4" rx="5" ry="4.1" />
      <circle cx="5.6" cy="10.8" r="2.1" />
      <circle cx="9.4" cy="7.2" r="2.1" />
      <circle cx="14.6" cy="7.2" r="2.1" />
      <circle cx="18.4" cy="10.8" r="2.1" />
    </svg>
  );
}

function CheckIcon({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

export default function VoluntariadoPage() {
  const { contato } = useSiteContent();
  const texto = paginaVoluntariado;
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [bairro, setBairro] = useState("");
  const [dias, setDias] = useState("");
  const [horarios, setHorarios] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const url = whatsappVoluntariadoUrl(contato.whatsappNumero, {
      nome: nome.trim(),
      whatsapp: whatsapp.trim(),
      bairro: bairro.trim(),
      dias: dias.trim(),
      horarios: horarios.trim(),
    });
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="bg-creme">
      <PageHero
        id="voluntariado-titulo"
        selo={texto.heroSelo}
        titulo={texto.heroTitulo}
        destaque={texto.heroDestaque}
        descricao={texto.heroDescricao}
        topicos={texto.heroTopicos}
        imagem={texto.heroImagem}
        imagemAlt="Voluntários com animais resgatados"
        cartaoRotulo={texto.heroCartaoRotulo}
        cartaoTexto={texto.heroCartaoTexto}
        acoes={[
          {
            href: "#voluntariado-form",
            label: "Quero ser voluntário",
            icone: "pata",
          },
          {
            href: contato.whatsappUrl,
            label: "Falar no WhatsApp",
            icone: "whatsapp",
            externo: true,
          },
        ]}
      />

      <section
        id="voluntariado-form"
        aria-labelledby="voluntariado-form-titulo"
        className="scroll-mt-24 bg-branco"
      >
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <header className="mx-auto mb-10 max-w-2xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-terracota/20 bg-creme px-4 py-1.5 text-[11px] font-extrabold tracking-widest text-terracota uppercase shadow-sm">
              <PawIcon className="h-4 w-4" />
              {texto.formSelo}
            </p>
            <h2
              id="voluntariado-form-titulo"
              className="mt-4 text-2xl font-extrabold tracking-tight text-preto sm:text-3xl"
            >
              {texto.formTitulo}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-preto/70">
              {texto.formDescricao}
            </p>
          </header>

          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div className="grid gap-6">
              <article className="rounded-3xl border border-marrom/10 bg-creme p-6 shadow-sm sm:p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-terracota text-white shadow-sm">
                  <PawIcon className="h-5.5 w-5.5" />
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-preto">
                  {texto.formAjudaTitulo}
                </h3>
                <ul className="mt-4 grid gap-3">
                  {texto.formAjudaItens.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-preto/70"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-terracota/10 text-terracota">
                        <CheckIcon />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </article>

              <article className="rounded-3xl border border-laranja/40 bg-laranja-claro p-6 sm:p-7">
                <h3 className="text-lg font-extrabold text-preto">
                  {texto.formForneceTitulo}
                </h3>
                <ul className="mt-4 grid gap-2.5">
                  {texto.formForneceItens.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-marrom-dark/80"
                    >
                      <CheckIcon className="mt-1 h-3.5 w-3.5 shrink-0 text-terracota" />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </div>

            <div className="overflow-hidden rounded-3xl border border-marrom/10 bg-branco shadow-lg">
              <div className="space-y-6 p-6 sm:p-8">
                <div>
                  <h3 className="text-xl font-extrabold tracking-tight text-preto">
                    {texto.formCartaoTitulo}
                  </h3>
                  <p className="mt-2 rounded-2xl bg-creme p-4 text-sm leading-relaxed text-preto/70">
                    {texto.formAviso}
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-4">
                  <div>
                    <label htmlFor="vol-nome" className={labelClass}>
                      Nome completo <span className="text-terracota">*</span>
                    </label>
                    <input
                      id="vol-nome"
                      type="text"
                      required
                      minLength={3}
                      autoComplete="name"
                      aria-required="true"
                      placeholder="Seu nome completo"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="vol-whatsapp" className={labelClass}>
                      WhatsApp com DDD <span className="text-terracota">*</span>
                    </label>
                    <input
                      id="vol-whatsapp"
                      type="tel"
                      required
                      minLength={8}
                      inputMode="tel"
                      autoComplete="tel"
                      aria-required="true"
                      placeholder="(XX) XXXXX-XXXX"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="vol-bairro" className={labelClass}>
                      Bairro/Comunidade <span className="text-terracota">*</span>
                    </label>
                    <input
                      id="vol-bairro"
                      type="text"
                      required
                      minLength={2}
                      autoComplete="address-level3"
                      aria-required="true"
                      placeholder="Onde você mora"
                      value={bairro}
                      onChange={(e) => setBairro(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="vol-dias" className={labelClass}>
                        Dias disponíveis <span className="text-terracota">*</span>
                      </label>
                      <input
                        id="vol-dias"
                        type="text"
                        required
                        aria-required="true"
                        placeholder="Ex: Seg, Qua, Sex"
                        value={dias}
                        onChange={(e) => setDias(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="vol-horarios" className={labelClass}>
                        Horários disponíveis <span className="text-terracota">*</span>
                      </label>
                      <input
                        id="vol-horarios"
                        type="text"
                        required
                        aria-required="true"
                        placeholder="Ex: 14h - 17h"
                        value={horarios}
                        onChange={(e) => setHorarios(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <label
                    htmlFor="vol-consentimento"
                    className="flex cursor-pointer items-start gap-3 rounded-2xl bg-creme p-4 text-sm leading-relaxed text-preto/70"
                  >
                    <input
                      id="vol-consentimento"
                      type="checkbox"
                      required
                      aria-required="true"
                      className="mt-0.5 h-4 w-4 shrink-0 accent-terracota"
                    />
                    <span>
                      {texto.formConsentimento}{" "}
                      <span className="font-bold text-terracota">*</span>
                    </span>
                  </label>

                  <button
                    type="submit"
                    className="mt-2 w-full rounded-full bg-terracota px-5 py-3 text-center text-sm font-extrabold text-white shadow-md transition hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
                  >
                    Enviar inscrição
                  </button>
                  <p className="text-center text-xs leading-relaxed text-preto/50">
                    Ao enviar, abriremos o WhatsApp da Patinhas Unidas com sua mensagem pronta.
                  </p>
                </form>

                <p className="border-t border-marrom/10 pt-4 text-center text-xs leading-relaxed text-preto/50">
                  Prefere conversar antes?{" "}
                  <a
                    href={contato.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-terracota hover:text-terracota-dark"
                  >
                    Chame no WhatsApp
                  </a>{" "}
                  ou visite{" "}
                  <a
                    href={contato.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-terracota hover:text-terracota-dark"
                  >
                    {contato.instagramLabel}
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
