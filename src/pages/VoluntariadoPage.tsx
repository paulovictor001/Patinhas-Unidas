import { useState, type FormEvent } from "react";
import filhote from "../assets/filhote.jpg";
import { paginaVoluntariado } from "../data/content";
import { useSiteContent, whatsappVoluntariadoUrl } from "../lib/useSiteContent";

const inputClass =
  "w-full rounded-xl border border-marrom/20 bg-branco px-4 py-2.5 text-sm text-preto placeholder:text-preto/40 focus:border-terracota focus:outline-none focus:ring-2 focus:ring-terracota/20";

export default function VoluntariadoPage() {
  const { contato, trabalhos, pagina } = useSiteContent();
  const texto = paginaVoluntariado;
  const imagem = pagina.quemSomosImagem;
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [areaInteresse, setAreaInteresse] = useState("");
  const [disponibilidade, setDisponibilidade] = useState("");
  const [mensagem, setMensagem] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const url = whatsappVoluntariadoUrl(contato.whatsappNumero, {
      nome: nome.trim(),
      telefone: telefone.trim(),
      email: email.trim(),
      areaInteresse: areaInteresse.trim() || "Onde precisar",
      disponibilidade: disponibilidade.trim(),
      mensagem: mensagem.trim(),
    });
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="bg-creme">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid items-stretch gap-8 md:grid-cols-2 lg:gap-12">
          <img
            src={imagem ? imagem.src : filhote}
            alt={imagem?.alt ?? "Voluntários com animais resgatados"}
            className="aspect-[16/10] h-full w-full rounded-2xl border border-marrom/10 bg-branco object-cover shadow-sm"
          />
          <div className="flex flex-col justify-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-preto sm:text-3xl">
              {texto.ajudaTitulo}
            </h1>
            <p className="mt-4 text-lg text-preto/70">{texto.ajudaDescricao}</p>
          </div>
        </div>

        <section aria-label={texto.formTitulo} className="mx-auto mt-14 max-w-3xl sm:mt-20">
          <div className="overflow-hidden rounded-3xl border border-marrom/10 bg-branco shadow-sm">
            <div className="space-y-6 p-6 sm:p-8">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-preto">
                  {texto.formTitulo}
                </h2>
                <p className="mt-2 rounded-2xl bg-creme p-4 text-sm text-preto/70">
                  {texto.formDescricao} Após o envio pelo WhatsApp, a Patinhas Unidas vai
                  conversar com você sobre os próximos passos.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="grid gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="vol-nome" className="mb-1 block text-sm font-bold text-preto">
                      Nome completo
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
                    <label
                      htmlFor="vol-telefone"
                      className="mb-1 block text-sm font-bold text-preto"
                    >
                      Telefone/WhatsApp
                    </label>
                    <input
                      id="vol-telefone"
                      type="tel"
                      required
                      minLength={8}
                      inputMode="tel"
                      autoComplete="tel"
                      aria-required="true"
                      placeholder="(00) 00000-0000"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="vol-email" className="mb-1 block text-sm font-bold text-preto">
                    E-mail
                  </label>
                  <input
                    id="vol-email"
                    type="email"
                    autoComplete="email"
                    placeholder="voce@exemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="vol-area" className="mb-1 block text-sm font-bold text-preto">
                      Área de interesse
                    </label>
                    <select
                      id="vol-area"
                      value={areaInteresse}
                      onChange={(e) => setAreaInteresse(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Onde precisar</option>
                      {trabalhos.map((trabalho) => (
                        <option key={trabalho.titulo} value={trabalho.titulo}>
                          {trabalho.titulo}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="vol-disponibilidade"
                      className="mb-1 block text-sm font-bold text-preto"
                    >
                      Disponibilidade
                    </label>
                    <input
                      id="vol-disponibilidade"
                      type="text"
                      placeholder="Ex.: fins de semana à tarde"
                      value={disponibilidade}
                      onChange={(e) => setDisponibilidade(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="vol-mensagem" className="mb-1 block text-sm font-bold text-preto">
                    Mensagem
                  </label>
                  <textarea
                    id="vol-mensagem"
                    rows={4}
                    placeholder="Conte como você quer ajudar"
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 rounded-full bg-terracota px-5 py-3 text-center text-sm font-bold text-white shadow hover:bg-terracota-dark"
                >
                  Enviar pelo WhatsApp
                </button>
                <p className="text-center text-xs text-preto/50">
                  Ao enviar, abriremos o WhatsApp da Patinhas Unidas com sua mensagem pronta.
                </p>
              </form>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <a
              href={contato.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border-2 border-marrom px-5 py-2 text-sm font-bold text-marrom hover:bg-marrom hover:text-creme"
            >
              Chamar no WhatsApp
            </a>
            <a
              href={contato.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border-2 border-marrom px-5 py-2 text-sm font-bold text-marrom hover:bg-marrom hover:text-creme"
            >
              {contato.instagramLabel}
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
