import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import type { Animal } from "../data/content";
import { formatAnimalAge, type PublicAnimalDetail } from "../lib/animals";
import { routes } from "../lib/routes";
import { useSiteContent, whatsappAdocaoFormUrl } from "../lib/useSiteContent";
import { useToast } from "../lib/useToast";
import { isPublicAnimalDetail } from "../lib/useAnimalDetail";

const inputClass =
  "w-full rounded-xl border border-marrom/20 bg-branco px-4 py-2.5 text-sm text-preto placeholder:text-preto/40 focus:border-terracota focus:outline-none focus:ring-2 focus:ring-terracota/20";

export default function AdocaoForm({
  animal,
}: {
  animal: Animal | PublicAnimalDetail;
}) {
  const { notify } = useToast();
  const { contato, paginaAdocao } = useSiteContent();
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [apelido, setApelido] = useState("");
  const [rgCpf, setRgCpf] = useState("");
  const [endereco, setEndereco] = useState("");
  const [referencia, setReferencia] = useState("");
  const [telefone, setTelefone] = useState("");

  const publico = isPublicAnimalDetail(animal);
  const tipo = publico
    ? animal.tipo === "CACHORRO"
      ? "cachorro"
      : "gato"
    : animal.tipo;
  const sexo = publico
    ? animal.sexo === "MACHO"
      ? "macho"
      : "fêmea"
    : animal.sexo;
  const idade = publico ? formatAnimalAge(animal) : animal.idade;
  const codigo = publico ? `#${animal.id}` : animal.codigo;
  const codigoWhatsApp = publico ? `ID ${animal.id}` : animal.codigo;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const url = whatsappAdocaoFormUrl(contato.whatsappNumero, animal.nome, codigoWhatsApp, {
      nomeCompleto: nomeCompleto.trim(),
      apelido: apelido.trim(),
      rgCpf: rgCpf.trim(),
      endereco: endereco.trim(),
      referencia: referencia.trim(),
      telefone: telefone.trim(),
    });
    const whatsappWindow = window.open(url, "_blank", "noopener,noreferrer");
    if (whatsappWindow) notify("success", "Mensagem de adoção preparada no WhatsApp. Revise e envie por lá.");
    else notify("warning", "O navegador bloqueou a abertura do WhatsApp. Permita pop-ups e tente novamente.");
  }

  return (
    <section aria-label={`Adotar ${animal.nome}`} className="bg-creme">
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Link
          to={routes.animal(animal.id)}
          className="inline-block rounded-full border-2 border-marrom px-4 py-1.5 text-sm font-bold text-marrom hover:bg-marrom hover:text-creme"
        >
          ← Voltar para {animal.nome}
        </Link>

        <div className="mt-4 overflow-hidden rounded-3xl border border-marrom/10 bg-branco shadow-sm">
          <div className="space-y-6 p-6 sm:p-8">
            <div>
              <h1 className="heading-page">
                Quero adotar {tipo === "gato" ? "esta" : "este"} {tipo}:{" "}
                {animal.nome}
              </h1>
              <p className="mt-2 text-sm capitalize text-preto/60">
                {tipo} • {idade} • {sexo} • Código: {codigo}
              </p>
            </div>

            <p className="rounded-2xl bg-creme p-4 text-sm text-preto/70">
              {paginaAdocao.formDescricao} O preenchimento deste formulário{" "}
              <strong>não significa aprovação automática da adoção</strong>. Após o envio
              das informações pelo WhatsApp, a Patinhas Unidas vai analisar o seu perfil e
              dará continuidade ao processo caso a adoção seja aprovada, com a assinatura
              do Termo de Adoção Responsável.
            </p>

            <form onSubmit={handleSubmit} className="grid gap-4">
              <div>
                <label htmlFor="adocao-nome" className="mb-1 block text-sm font-bold text-preto">
                  Nome completo
                </label>
                <input
                  id="adocao-nome"
                  type="text"
                  required
                  minLength={3}
                  autoComplete="name"
                  aria-required="true"
                  placeholder="Seu nome completo"
                  value={nomeCompleto}
                  onChange={(e) => setNomeCompleto(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="adocao-apelido" className="mb-1 block text-sm font-bold text-preto">
                    Apelido
                  </label>
                  <input
                    id="adocao-apelido"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="nickname"
                    aria-required="true"
                    placeholder="Como podemos te chamar"
                    value={apelido}
                    onChange={(e) => setApelido(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="adocao-rgcpf" className="mb-1 block text-sm font-bold text-preto">
                    RG/CPF
                  </label>
                  <input
                    id="adocao-rgcpf"
                    type="text"
                    required
                    minLength={3}
                    aria-required="true"
                    placeholder="Seu RG ou CPF"
                    value={rgCpf}
                    onChange={(e) => setRgCpf(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="adocao-endereco" className="mb-1 block text-sm font-bold text-preto">
                  Endereço completo
                </label>
                <input
                  id="adocao-endereco"
                  type="text"
                  required
                  minLength={5}
                  autoComplete="street-address"
                  aria-required="true"
                  placeholder="Rua, número, bairro, cidade"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="adocao-referencia" className="mb-1 block text-sm font-bold text-preto">
                  Referência do endereço
                </label>
                <input
                  id="adocao-referencia"
                  type="text"
                  required
                  minLength={3}
                  aria-required="true"
                  placeholder="Ponto de referência próximo"
                  value={referencia}
                  onChange={(e) => setReferencia(e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="adocao-telefone" className="mb-1 block text-sm font-bold text-preto">
                  Telefone
                </label>
                <input
                  id="adocao-telefone"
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
      </div>
    </section>
  );
}
