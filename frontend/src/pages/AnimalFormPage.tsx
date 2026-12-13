import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { ApiError, api } from "../lib/api";
import { useAuth } from "../lib/useAuth";
import { routes } from "../lib/routes";
import { auth, type Address } from "../lib/auth";

interface AnimalForm {
  nome: string; tipo: "CACHORRO" | "GATO"; sexo: "" | "MACHO" | "FEMEA";
  idade_anos: string; idade_meses: string; personalidade: string;
  condicoes_fisicas: string; doencas: string; vermifugado: boolean;
  castrado: boolean; quantidade_disponivel: string; descricao: string;
  endereco_id: string;
}

const initial: AnimalForm = {
  nome: "", tipo: "CACHORRO", sexo: "", idade_anos: "", idade_meses: "",
  personalidade: "", condicoes_fisicas: "", doencas: "", vermifugado: false,
  castrado: false, quantidade_disponivel: "1", descricao: "", endereco_id: "",
};

export default function AnimalFormPage() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const edit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdminPanel = user?.perfil === "ADMINISTRADOR" || pathname.startsWith("/admin/");
  const profileRoute = isAdminPanel ? routes.adminProfile : routes.profile;
  const [values, setValues] = useState<AnimalForm>(initial);
  const [photo, setPhoto] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const completeAddresses = addresses.filter((address) => [address.cep, address.logradouro, address.numero, address.bairro, address.cidade, address.uf].every((value) => value.trim()));

  useEffect(() => {
    let active = true;
    auth.addresses().then((items) => { if (active) setAddresses(items); })
      .catch(() => { if (active) setMessage("Não foi possível carregar seus endereços."); })
      .finally(() => { if (active) setAddressesLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!id) return;
    let active = true;
    api.get<AnimalForm>(`/meus-animais/${encodeURIComponent(id)}/`).then((animal) => {
      if (active) setValues({ ...initial, ...animal, endereco_id: String(animal.endereco_id ?? ""), idade_anos: String(animal.idade_anos ?? ""), idade_meses: String(animal.idade_meses ?? ""), quantidade_disponivel: String(animal.quantidade_disponivel ?? 1) });
    }).catch(() => { if (active) setMessage("Não foi possível carregar os dados deste animal."); });
    return () => { active = false; };
  }, [id]);

  const update = (field: keyof AnimalForm, value: string | boolean) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: [] }));
  };

  function selectPhoto(file?: File) {
    setPhoto(null);
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrors((current) => ({ ...current, foto: ['Escolha uma imagem JPEG, PNG ou WebP.'] }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((current) => ({ ...current, foto: ['A imagem deve ter no máximo 5 MB.'] }));
      return;
    }
    setErrors((current) => ({ ...current, foto: [] }));
    setPhoto(file);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setErrors({}); setMessage("");
    const payload = {
      ...values,
      idade_anos: values.idade_anos === "" ? null : Number(values.idade_anos),
      idade_meses: values.idade_meses === "" ? null : Number(values.idade_meses),
      quantidade_disponivel: Number(values.quantidade_disponivel),
      endereco_id: Number(values.endereco_id),
    };
    try {
      const saved = id
        ? await api.patch<{ id: string | number }>(`/meus-animais/${encodeURIComponent(id)}/`, payload)
        : await api.post<{ id: string | number }>("/meus-animais/", payload);
      const animalId = id ?? saved.id;
      if (photo && animalId) {
        const form = new FormData(); form.append("foto", photo);
        try { await api.post(`/meus-animais/${encodeURIComponent(String(animalId))}/fotos/`, form); }
        catch { setMessage("Os dados foram salvos, mas a foto não foi enviada. Edite o animal e tente novamente."); setSaving(false); return; }
      }
      setMessage(user?.perfil === "ADMINISTRADOR" ? "Cadastro do animal salvo." : "Cadastro salvo. O animal ficará aguardando aprovação antes de aparecer na área pública.");
      if (!edit) window.setTimeout(() => navigate(profileRoute), 1200);
    } catch (error) {
      if (error instanceof ApiError) { setErrors(error.fieldErrors); setMessage(error.message); }
      else setMessage("Não foi possível salvar o cadastro. Tente novamente.");
    } finally { setSaving(false); }
  }

  const input = "w-full rounded-lg border border-marrom/20 bg-branco px-4 py-3 text-preto focus-visible:outline-2 focus-visible:outline-terracota";
  const error = (field: keyof AnimalForm) => errors[field]?.join(" ");
  const label = (field: keyof AnimalForm, title: string, control: ReactNode) => <label className="block space-y-1.5 text-sm font-bold text-marrom">{title}{control}{error(field) && <span className="block font-normal text-terracota">{error(field)}</span>}</label>;

  return (
    <section className="bg-creme px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <Link to={profileRoute} className="text-sm font-bold text-terracota underline underline-offset-4">Voltar ao perfil</Link>
        <h1 className="heading-page mt-5">{edit ? "Editar animal" : "Cadastrar animal"}</h1>
        <p className="body-copy mt-3 max-w-2xl">Conte um pouco sobre o animal para que a equipe possa conhecer e avaliar o cadastro.</p>
        {user?.perfil === "CONTRIBUINTE" && <p className="mt-5 rounded-lg border-l-4 border-laranja bg-laranja-claro p-4 text-sm leading-relaxed text-marrom">Cadastros de contribuintes passam por aprovação antes da publicação na área de adoção.</p>}
        {message && <p role="status" className="mt-5 rounded-lg bg-laranja-claro px-4 py-3 text-sm text-marrom">{message}</p>}
        <form onSubmit={submit} className="mt-7 space-y-8 rounded-2xl border border-marrom/10 bg-branco p-6 sm:p-9">
          <fieldset className="grid gap-5 sm:grid-cols-2">
            <legend className="mb-5 text-lg font-extrabold text-marrom">Sobre o animal</legend>
            {label("nome", "Nome", <input className={input} value={values.nome} onChange={(e) => update("nome", e.target.value)} required />)}
            {label("tipo", "Espécie", <select className={input} value={values.tipo} onChange={(e) => update("tipo", e.target.value)}><option value="CACHORRO">Cachorro</option><option value="GATO">Gato</option></select>)}
            {label("sexo", "Sexo", <select className={input} value={values.sexo} onChange={(e) => update("sexo", e.target.value)} required><option value="">Selecione</option><option value="MACHO">Macho</option><option value="FEMEA">Fêmea</option></select>)}
            {label("idade_anos", "Idade em anos", <input className={input} type="number" min="0" value={values.idade_anos} onChange={(e) => update("idade_anos", e.target.value)} />)}
            {label("idade_meses", "Meses adicionais", <input className={input} type="number" min="0" max="11" value={values.idade_meses} onChange={(e) => update("idade_meses", e.target.value)} />)}
            {label("quantidade_disponivel", "Quantidade disponível", <input className={input} type="number" min="1" value={values.quantidade_disponivel} onChange={(e) => update("quantidade_disponivel", e.target.value)} required />)}
          </fieldset>

          <fieldset className="grid gap-5 sm:grid-cols-2">
            <legend className="mb-5 text-lg font-extrabold text-marrom">Saúde e comportamento</legend>
            {label("personalidade", "Personalidade", <textarea className={input} rows={3} value={values.personalidade} onChange={(e) => update("personalidade", e.target.value)} required />)}
            {label("condicoes_fisicas", "Condições físicas", <textarea className={input} rows={3} value={values.condicoes_fisicas} onChange={(e) => update("condicoes_fisicas", e.target.value)} required />)}
            {label("doencas", "Doenças existentes", <textarea className={input} rows={3} value={values.doencas} onChange={(e) => update("doencas", e.target.value)} />)}
            <div className="space-y-4 pt-1">
              <label className="flex items-center gap-3 text-sm font-bold text-marrom"><input type="checkbox" className="h-5 w-5 accent-terracota" checked={values.vermifugado} onChange={(e) => update("vermifugado", e.target.checked)} /> Vermifugado</label>
              <label className="flex items-center gap-3 text-sm font-bold text-marrom"><input type="checkbox" className="h-5 w-5 accent-terracota" checked={values.castrado} onChange={(e) => update("castrado", e.target.checked)} /> Castrado</label>
            </div>
          </fieldset>

          <fieldset className="grid gap-5">
            <legend className="mb-5 text-lg font-extrabold text-marrom">Descrição e localização</legend>
            {label("descricao", "Descrição", <textarea className={input} rows={4} value={values.descricao} onChange={(e) => update("descricao", e.target.value)} required />)}
            {label("endereco_id", "Endereço onde o animal está", <select className={input} value={values.endereco_id} onChange={(e) => update("endereco_id", e.target.value)} required disabled={addressesLoading || completeAddresses.length === 0}><option value="">{addressesLoading ? "Carregando endereços…" : "Selecione um endereço"}</option>{completeAddresses.map((address) => <option key={address.id} value={address.id}>{address.apelido} — {address.bairro}, {address.cidade}/{address.uf}</option>)}</select>)}
            {completeAddresses.length === 0 && !addressesLoading && <p className="-mt-3 text-sm text-terracota">Adicione ou complete um endereço no seu perfil: <Link className="font-bold underline" to={isAdminPanel ? routes.adminEditProfile : routes.editProfile}>gerenciar endereços</Link>.</p>}
            {addresses.find((address) => String(address.id) === values.endereco_id) && <p className="-mt-3 text-sm text-preto/60">A página pública exibirá somente bairro, cidade e UF. Rua, número e CEP ficam privados.</p>}
            <label className="block space-y-2 text-sm font-bold text-marrom">Foto do animal
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => selectPhoto(e.target.files?.[0])} className="block w-full rounded-lg border border-marrom/20 p-3 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-laranja-claro file:px-4 file:py-2 file:font-bold file:text-marrom" aria-invalid={Boolean(errors.foto?.length)} aria-describedby={errors.foto?.length ? "photo-error" : undefined} />
              <span className="block font-normal text-preto/60">JPG, PNG ou WebP, até 5 MB.</span>
              {errors.foto?.length ? <span id="photo-error" className="block font-normal text-terracota">{errors.foto.join(" ")}</span> : null}
            </label>
          </fieldset>
          <button disabled={saving} className="rounded-full bg-terracota px-7 py-3 font-bold text-white hover:bg-terracota-dark disabled:opacity-60">{saving ? "Salvando…" : edit ? "Salvar alterações" : "Cadastrar animal"}</button>
        </form>
      </div>
    </section>
  );
}
