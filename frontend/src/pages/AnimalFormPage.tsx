import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { ArrowDown, ArrowUp, Star, Trash2, X } from "lucide-react";
import ConfirmDialog from "../components/ConfirmDialog";
import { ApiError, api } from "../lib/api";
import { useAuth } from "../lib/useAuth";
import { routes } from "../lib/routes";
import { auth, type Address } from "../lib/auth";
import { animalApi, type AnimalPhoto } from "../lib/animals";
import { useToast } from "../lib/useToast";

interface AnimalForm {
  nome: string; tipo: "CACHORRO" | "GATO"; sexo: "" | "MACHO" | "FEMEA";
  idade_anos: string; idade_meses: string; personalidade: string;
  condicoes_fisicas: string; doencas: string; vermifugado: boolean;
  castrado: boolean; quantidade_disponivel: string; descricao: string;
  endereco_id: string;
}

interface PendingPhoto {
  file: File;
  preview: string;
}

const initial: AnimalForm = {
  nome: "", tipo: "CACHORRO", sexo: "", idade_anos: "", idade_meses: "",
  personalidade: "", condicoes_fisicas: "", doencas: "", vermifugado: false,
  castrado: false, quantidade_disponivel: "1", descricao: "", endereco_id: "",
};

const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

export default function AnimalFormPage() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const edit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useToast();
  const [step, setStep] = useState(0);
  const [stepDirection, setStepDirection] = useState<"next" | "previous">("next");
  const formRef = useRef<HTMLFormElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const steps = ["Animal", "Saúde", "Endereço", "Descrição e foto"];
  const isAdminPanel = user?.perfil === "ADMINISTRADOR" || pathname.startsWith("/admin/");
  const profileRoute = isAdminPanel ? routes.adminProfile : routes.profile;
  const profileEditRoute = isAdminPanel ? routes.adminEditProfile : routes.editProfile;
  const [values, setValues] = useState<AnimalForm>(initial);
  const [photos, setPhotos] = useState<AnimalPhoto[]>([]);
  const [pendingPhotos, setPendingPhotos] = useState<PendingPhoto[]>([]);
  const pendingPhotosRef = useRef<PendingPhoto[]>([]);
  const [photoToRemove, setPhotoToRemove] = useState<AnimalPhoto | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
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
    api.get<AnimalForm & { fotos?: AnimalPhoto[] }>(`/meus-animais/${encodeURIComponent(id)}/`).then((animal) => {
      if (!active) return;
      setValues({ ...initial, ...animal, endereco_id: String(animal.endereco_id ?? ""), idade_anos: String(animal.idade_anos ?? ""), idade_meses: String(animal.idade_meses ?? ""), quantidade_disponivel: String(animal.quantidade_disponivel ?? 1) });
      setPhotos(animal.fotos ?? []);
    }).catch(() => { if (active) setMessage("Não foi possível carregar os dados deste animal."); });
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    pendingPhotosRef.current = pendingPhotos;
  }, [pendingPhotos]);

  useEffect(() => () => {
    pendingPhotosRef.current.forEach((item) => URL.revokeObjectURL(item.preview));
  }, []);

  const update = (field: keyof AnimalForm, value: string | boolean) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: [] }));
  };

  function removePendingPhoto(index: number) {
    setPendingPhotos((current) => {
      const item = current[index];
      if (item) URL.revokeObjectURL(item.preview);
      return current.filter((_, itemIndex) => itemIndex !== index);
    });
  }

  async function uploadPhotos(animalId: string, files: File[]) {
    setPhotoBusy(true);
    const added: AnimalPhoto[] = [];
    const failures: string[] = [];
    for (const file of files) {
      try {
        added.push(await animalApi.uploadAnimalPhoto(animalId, file));
      } catch (error) {
        failures.push(error instanceof ApiError ? error.message : "Não foi possível enviar uma das fotos.");
      }
    }
    if (added.length) {
      setPhotos((current) => [...current, ...added].sort((a, b) => a.ordem - b.ordem || a.id - b.id));
      notify("success", added.length === 1 ? "Foto adicionada." : `${added.length} fotos adicionadas.`);
    }
    if (failures.length) {
      const detail = failures[0];
      notify("error", failures.length === 1 ? `Não foi possível enviar uma foto. ${detail}` : `Não foi possível enviar ${failures.length} fotos. ${detail}`);
    }
    setPhotoBusy(false);
  }

  function selectPhotos(input: HTMLInputElement) {
    const selected = Array.from(input.files ?? []);
    input.value = "";
    if (!selected.length) return;
    const accepted: File[] = [];
    const rejected: string[] = [];
    for (const file of selected) {
      if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
        rejected.push(`${file.name}: use uma imagem JPEG, PNG ou WebP.`);
      } else if (file.size > MAX_PHOTO_SIZE) {
        rejected.push(`${file.name}: a imagem deve ter no máximo 5 MB.`);
      } else {
        accepted.push(file);
      }
    }
    setErrors((current) => ({ ...current, foto: rejected }));
    if (!accepted.length) return;
    if (edit && id) {
      void uploadPhotos(id, accepted);
      return;
    }
    setPendingPhotos((current) => [
      ...current,
      ...accepted.map((file) => ({ file, preview: URL.createObjectURL(file) })),
    ]);
  }

  async function setPrimaryPhoto(photo: AnimalPhoto) {
    if (!id) return;
    setPhotoBusy(true);
    try {
      const updated = await animalApi.updateAnimalPhoto(id, photo.id, { principal: true });
      setPhotos((current) => current.map((item) => (item.id === photo.id ? updated : { ...item, principal: false })));
      notify("success", "Foto principal atualizada.");
    } catch (error) {
      notify("error", error instanceof ApiError ? error.message : "Não foi possível definir a foto principal.");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function movePhoto(index: number, direction: -1 | 1) {
    if (!id) return;
    const target = index + direction;
    if (target < 0 || target >= photos.length) return;
    const reordered = [...photos];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    setPhotoBusy(true);
    try {
      const updated = await animalApi.reorderAnimalPhotos(id, reordered.map((item) => item.id));
      setPhotos(updated);
      notify("success", "Ordem das fotos atualizada.");
    } catch (error) {
      notify("error", error instanceof ApiError ? error.message : "Não foi possível reordenar as fotos.");
    } finally {
      setPhotoBusy(false);
    }
  }

  async function removePhoto() {
    if (!id || !photoToRemove) return;
    setPhotoBusy(true);
    try {
      await animalApi.deleteAnimalPhoto(id, photoToRemove.id);
      setPhotos(await animalApi.animalPhotos(id));
      notify("success", "Foto excluída.");
    } catch (error) {
      notify("error", error instanceof ApiError ? error.message : "Não foi possível excluir a foto.");
    } finally {
      setPhotoToRemove(null);
      setPhotoBusy(false);
    }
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
      if (!edit && animalId && pendingPhotos.length) {
        const failures: string[] = [];
        for (const [index, item] of pendingPhotos.entries()) {
          try {
            await animalApi.uploadAnimalPhoto(animalId, item.file, { ordem: index, principal: index === 0 });
          } catch (error) {
            failures.push(error instanceof ApiError ? error.message : "Não foi possível enviar uma das fotos.");
          }
        }
        pendingPhotos.forEach((item) => URL.revokeObjectURL(item.preview));
        setPendingPhotos([]);
        if (failures.length) {
          const detail = failures.length === 1 ? "uma foto não foi enviada" : `${failures.length} fotos não foram enviadas`;
          const warning = `Os dados foram salvos, mas ${detail}. ${failures[0]}`;
          setMessage(warning);
          notify("warning", warning);
          setSaving(false);
          window.setTimeout(() => navigate(isAdminPanel ? routes.adminEditAnimal(animalId) : routes.editAnimal(animalId)), 1200);
          return;
        }
      }
      if (pendingPhotos.length && edit) {
        pendingPhotos.forEach((item) => URL.revokeObjectURL(item.preview));
        setPendingPhotos([]);
      }
      setMessage(user?.perfil === "ADMINISTRADOR" ? "Cadastro do animal salvo." : "Cadastro salvo. O animal ficará aguardando aprovação antes de aparecer na área pública.");
      notify("success", edit ? "Cadastro do animal atualizado." : user?.perfil === "ADMINISTRADOR" ? "Animal cadastrado." : "Animal cadastrado e aguardando aprovação.");
      if (!edit) window.setTimeout(() => navigate(profileRoute), 1200);
    } catch (error) {
      notify("error", error instanceof ApiError ? error.message : "Não foi possível salvar o cadastro. Tente novamente.");
      if (error instanceof ApiError) { setErrors(error.fieldErrors); setMessage(error.message); }
      else setMessage("Não foi possível salvar o cadastro. Tente novamente.");
    } finally { setSaving(false); }
  }

  const input = "w-full rounded-lg border border-marrom/20 bg-branco px-4 py-3 text-preto focus-visible:outline-2 focus-visible:outline-terracota";
  const error = (field: keyof AnimalForm) => errors[field]?.join(" ");
  const label = (field: keyof AnimalForm, title: string, control: ReactNode) => <label className="block space-y-1.5 text-sm font-bold text-marrom">{title}{control}{error(field) && <span className="block font-normal text-terracota">{error(field)}</span>}</label>;

  function moveStep(nextStep: number) {
    if (nextStep > step && formRef.current) {
      const invalid = formRef.current.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("[data-step-content]:not([hidden]) :invalid");
      if (invalid) {
        invalid.focus();
        invalid.reportValidity();
        return;
      }
    }
    setStepDirection(nextStep > step ? "next" : "previous");
    setStep(nextStep);
    window.setTimeout(() => stepHeadingRef.current?.focus(), 30);
  }

  return (
    <section className="bg-creme px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-4xl">
        <Link to={profileRoute} className="text-sm font-bold text-terracota underline underline-offset-4">Voltar ao perfil</Link>
        <h1 className="heading-page mt-5">{edit ? "Editar animal" : "Cadastrar animal"}</h1>
        <p className="body-copy mt-3 max-w-2xl">Conte um pouco sobre o animal para que a equipe possa conhecer e avaliar o cadastro.</p>
        {user?.perfil === "CONTRIBUINTE" && <p className="mt-5 rounded-lg border-l-4 border-laranja bg-laranja-claro p-4 text-sm leading-relaxed text-marrom">Cadastros de contribuintes passam por aprovação antes da publicação na área de adoção.</p>}
        {message && <p role="status" className="mt-5 rounded-lg bg-laranja-claro px-4 py-3 text-sm text-marrom">{message}</p>}
        <form ref={formRef} onSubmit={submit} className="mt-7 overflow-hidden rounded-2xl border border-marrom/10 bg-branco shadow-sm">
          <nav aria-label="Etapas do cadastro" className="border-b border-marrom/10 bg-creme/60 px-5 py-5 sm:px-9 sm:py-6">
            <ol className="grid grid-cols-4 gap-2 sm:gap-4">
              {steps.map((title, index) => <li key={title}>
                <button type="button" onClick={() => index < step && moveStep(index)} aria-current={step === index ? "step" : undefined} aria-label={`Etapa ${index + 1}: ${title}${index < step ? ", concluída, voltar para esta etapa" : ""}`} className={`group flex w-full flex-col items-start gap-2 text-left text-xs font-bold sm:flex-row sm:items-center sm:gap-3 sm:text-sm ${index <= step ? "text-marrom" : "text-preto/45"}`}>
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border text-sm transition-colors ${index === step ? "border-terracota bg-terracota text-white" : index < step ? "border-marrom bg-marrom text-white" : "border-marrom/20 bg-white"}`}>{index < step ? "✓" : index + 1}</span>
                  <span>{title}</span>
                </button>
              </li>)}
            </ol>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-marrom/10" role="progressbar" aria-label="Progresso do cadastro" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1}><div className="h-full rounded-full bg-terracota transition-[width] duration-300" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
          </nav>
          <div key={step} data-step-content className={`step-panel-${stepDirection} p-5 sm:p-9`}>
            <h2 ref={stepHeadingRef} tabIndex={-1} className="heading-card mb-1 text-xl sm:text-2xl">{steps[step]}</h2>
            <p className="mb-7 text-sm leading-relaxed text-preto/60">{["Informações básicas para identificar o animal.", "Conte à equipe sobre o bem-estar e o temperamento.", "Escolha um endereço salvo. Apenas a localização geral será pública.", "Uma boa descrição e fotos ajudam as pessoas a conhecer o animal."][step]}</p>
          {step === 0 && <fieldset className="grid gap-5 sm:grid-cols-2">
            <legend className="sr-only">Informações do animal</legend>
            {label("nome", "Nome", <input className={input} value={values.nome} onChange={(e) => update("nome", e.target.value)} required />)}
            {label("tipo", "Espécie", <select className={input} value={values.tipo} onChange={(e) => update("tipo", e.target.value)}><option value="CACHORRO">Cachorro</option><option value="GATO">Gato</option></select>)}
            {label("sexo", "Sexo", <select className={input} value={values.sexo} onChange={(e) => update("sexo", e.target.value)} required><option value="">Selecione</option><option value="MACHO">Macho</option><option value="FEMEA">Fêmea</option></select>)}
            <div className="grid min-w-0 grid-cols-2 gap-2">
              {label("idade_anos", "Idade em anos", <input className={`${input} px-2.5 text-sm`} type="number" min="0" value={values.idade_anos} onChange={(e) => update("idade_anos", e.target.value)} />)}
              {label("idade_meses", "Meses adicionais", <input className={`${input} px-2.5 text-sm`} type="number" min="0" max="11" value={values.idade_meses} onChange={(e) => update("idade_meses", e.target.value)} />)}
            </div>
            {label("quantidade_disponivel", "Quantidade disponível", <input className={input} type="number" min="1" value={values.quantidade_disponivel} onChange={(e) => update("quantidade_disponivel", e.target.value)} required />)}
          </fieldset>}

          {step === 1 && <fieldset className="grid gap-5 sm:grid-cols-2">
            <legend className="sr-only">Saúde e comportamento</legend>
            {label("personalidade", "Personalidade", <textarea className={input} rows={3} value={values.personalidade} onChange={(e) => update("personalidade", e.target.value)} required />)}
            {label("condicoes_fisicas", "Condições físicas", <textarea className={input} rows={3} value={values.condicoes_fisicas} onChange={(e) => update("condicoes_fisicas", e.target.value)} required />)}
            {label("doencas", "Doenças existentes", <textarea className={input} rows={3} value={values.doencas} onChange={(e) => update("doencas", e.target.value)} />)}
            <div className="space-y-4 pt-1">
              <label className="flex items-center gap-3 text-sm font-bold text-marrom"><input type="checkbox" className="h-5 w-5 accent-terracota" checked={values.vermifugado} onChange={(e) => update("vermifugado", e.target.checked)} /> Vermifugado</label>
              <label className="flex items-center gap-3 text-sm font-bold text-marrom"><input type="checkbox" className="h-5 w-5 accent-terracota" checked={values.castrado} onChange={(e) => update("castrado", e.target.checked)} /> Castrado</label>
            </div>
          </fieldset>}

          {step === 2 && <fieldset className="grid gap-5">
            <legend className="sr-only">Endereço</legend>
            {label("endereco_id", "Endereço onde o animal está", <select className={input} value={values.endereco_id} onChange={(e) => update("endereco_id", e.target.value)} required disabled={addressesLoading || completeAddresses.length === 0}><option value="">{addressesLoading ? "Carregando endereços…" : "Selecione um endereço"}</option>{completeAddresses.map((address) => <option key={address.id} value={address.id}>{address.apelido} — {address.bairro}, {address.cidade}/{address.uf}</option>)}</select>)}
            <div className="-mt-3">
              <Link
                to={`${profileEditRoute}#enderecos`}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-terracota px-5 py-2.5 text-sm font-bold text-terracota transition-colors hover:bg-terracota/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
              >
                Adicionar novo endereço
              </Link>
            </div>
            {addresses.find((address) => String(address.id) === values.endereco_id) && <p className="-mt-3 text-sm text-preto/60">A página pública exibirá somente bairro, cidade e UF. Rua, número e CEP ficam privados.</p>}
          </fieldset>}

          {step === 3 && <fieldset className="grid gap-5">
            <legend className="sr-only">Descrição e foto</legend>
            {label("descricao", "Descrição", <textarea className={input} rows={5} value={values.descricao} onChange={(e) => update("descricao", e.target.value)} required />)}
            <div className="space-y-4 rounded-xl border border-marrom/15 bg-creme/40 p-4 sm:p-5">
              <div>
                <h3 className="text-sm font-bold text-marrom">Fotos do animal</h3>
                <p className="mt-1 text-sm text-preto/60">A foto principal aparece nos cards da vitrine e como primeira imagem da página pública. JPG, PNG ou WebP, até 5 MB cada.</p>
              </div>

              {edit ? (
                photos.length > 0 ? (
                  <ul className="grid gap-4 sm:grid-cols-2">
                    {photos.map((item, index) => (
                      <li key={item.id} className="overflow-hidden rounded-xl border border-marrom/15 bg-branco">
                        <div className="aspect-[4/3] bg-laranja-claro">
                          <img src={item.url} alt={`Foto ${index + 1} do animal`} className="h-full w-full object-cover" />
                        </div>
                        <div className="space-y-3 p-3">
                          <div>
                            {item.principal ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-marrom px-3 py-1 text-xs font-bold text-white">
                                <Star size={13} aria-hidden="true" /> Foto principal
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => void setPrimaryPhoto(item)}
                                disabled={photoBusy}
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-marrom/25 px-3 py-1.5 text-xs font-bold text-marrom transition-colors hover:bg-laranja-claro disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
                              >
                                <Star size={13} aria-hidden="true" /> Definir como principal
                              </button>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              aria-label={`Mover foto ${index + 1} para cima`}
                              onClick={() => void movePhoto(index, -1)}
                              disabled={photoBusy || index === 0}
                              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-marrom/20 px-2.5 py-1.5 text-xs font-bold text-marrom transition-colors hover:bg-laranja-claro disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
                            >
                              <ArrowUp size={14} aria-hidden="true" /> Subir
                            </button>
                            <button
                              type="button"
                              aria-label={`Mover foto ${index + 1} para baixo`}
                              onClick={() => void movePhoto(index, 1)}
                              disabled={photoBusy || index === photos.length - 1}
                              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-marrom/20 px-2.5 py-1.5 text-xs font-bold text-marrom transition-colors hover:bg-laranja-claro disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"
                            >
                              <ArrowDown size={14} aria-hidden="true" /> Descer
                            </button>
                            <button
                              type="button"
                              aria-label={`Excluir foto ${index + 1}`}
                              onClick={() => setPhotoToRemove(item)}
                              disabled={photoBusy}
                              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-terracota/40 px-2.5 py-1.5 text-xs font-bold text-terracota transition-colors hover:bg-terracota/5 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-terracota"
                            >
                              <Trash2 size={14} aria-hidden="true" /> Excluir
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-preto/65">Nenhuma foto cadastrada ainda.</p>
                )
              ) : pendingPhotos.length > 0 ? (
                <ul className="grid gap-4 sm:grid-cols-3">
                  {pendingPhotos.map((item, index) => (
                    <li key={`${item.file.name}-${index}`} className="overflow-hidden rounded-xl border border-marrom/15 bg-branco">
                      <div className="relative aspect-[4/3] bg-laranja-claro">
                        <img src={item.preview} alt={`Prévia da foto ${index + 1}`} className="h-full w-full object-cover" />
                        {index === 0 && <span className="absolute left-2 top-2 rounded-full bg-marrom px-2.5 py-1 text-xs font-bold text-white">Principal</span>}
                      </div>
                      <div className="flex items-center justify-between gap-2 p-2">
                        <span className="truncate text-xs text-preto/65">{item.file.name}</span>
                        <button
                          type="button"
                          aria-label={`Remover ${item.file.name}`}
                          onClick={() => removePendingPhoto(index)}
                          className="rounded-lg p-1.5 text-terracota hover:bg-terracota/10 focus-visible:outline-2 focus-visible:outline-terracota"
                        >
                          <X size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}

              <label className="block space-y-2 text-sm font-bold text-marrom">
                {edit ? "Adicionar fotos" : "Foto do animal (opcional)"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={(e) => selectPhotos(e.currentTarget)}
                  disabled={photoBusy}
                  className="block w-full rounded-lg border border-marrom/20 p-3 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-laranja-claro file:px-4 file:py-2 file:font-bold file:text-marrom disabled:opacity-60"
                  aria-invalid={Boolean(errors.foto?.length)}
                  aria-describedby={errors.foto?.length ? "photo-error" : undefined}
                />
                <span className="block font-normal text-preto/60">
                  {edit
                    ? "Você pode selecionar várias imagens; elas são enviadas assim que você escolhe os arquivos."
                    : "Você pode selecionar várias imagens de uma vez. A primeira será a foto principal."}
                </span>
                {errors.foto?.length ? <span id="photo-error" className="block font-normal text-terracota">{errors.foto.join(" ")}</span> : null}
              </label>
              {photoBusy && <p role="status" className="text-sm text-preto/65">Atualizando fotos…</p>}
            </div>
          </fieldset>}
          </div>
          <div className="flex flex-col-reverse gap-3 border-t border-marrom/10 bg-creme/40 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-9">
            <button type="button" onClick={() => step === 0 ? navigate(profileRoute) : moveStep(step - 1)} className="rounded-full border border-marrom/25 px-6 py-3 text-sm font-bold text-marrom transition-colors hover:bg-marrom/5 focus-visible:outline-2 focus-visible:outline-terracota">{step === 0 ? "Cancelar" : "Voltar"}</button>
            {step < steps.length - 1
              ? <button type="button" onClick={() => moveStep(step + 1)} className="rounded-full bg-terracota px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota">Continuar</button>
              : <button disabled={saving || photoBusy} className="rounded-full bg-terracota px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota disabled:opacity-60">{saving ? "Salvando…" : edit ? "Salvar alterações" : "Cadastrar animal"}</button>}
          </div>
        </form>
      </div>
      <ConfirmDialog
        open={photoToRemove !== null}
        title="Excluir esta foto?"
        description="A foto será removida do anúncio deste animal. Se ela for a principal, outra foto existente passa a ser a principal. Essa ação não pode ser desfeita."
        onCancel={() => setPhotoToRemove(null)}
        onConfirm={removePhoto}
      />
    </section>
  );
}
