import { useEffect, useState, type FormEvent } from "react";
import { useLocation } from "react-router";
import { MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import { ApiError } from "../lib/api";
import { auth, type Address, type AddressInput } from "../lib/auth";
import { formatCep, lookupViaCep } from "../lib/viacep";
import { useToast } from "../lib/useToast";

const emptyAddress: AddressInput = {
  apelido: "", cep: "", logradouro: "", numero: "", bairro: "", cidade: "", uf: "", complemento: "",
};

export default function AddressManager({ onChange }: { onChange?: () => void }) {
  const { notify } = useToast();
  const { hash } = useLocation();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [values, setValues] = useState<AddressInput>(emptyAddress);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cepStatus, setCepStatus] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  async function loadAddresses() {
    try {
      setAddresses(await auth.addresses());
      setError("");
    } catch {
      setError("Não foi possível carregar seus endereços.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    auth.addresses().then((items) => {
      if (active) setAddresses(items);
    }).catch(() => {
      if (active) setError("Não foi possível carregar seus endereços.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (hash !== "#enderecos") return;
    setEditingId(null);
    setValues(emptyAddress);
    setFieldErrors({});
    setCepStatus("");
    setFormOpen(true);
    const frame = window.requestAnimationFrame(() => {
      document.getElementById("address-apelido")?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash]);

  function openNew() {
    setEditingId(null);
    setValues(emptyAddress);
    setFieldErrors({});
    setCepStatus("");
    setFormOpen(true);
  }

  function openEdit(address: Address) {
    setEditingId(address.id);
    setValues({ ...address, cep: formatCep(address.cep) });
    setFieldErrors({});
    setCepStatus("");
    setFormOpen(true);
  }

  function update(field: keyof AddressInput, value: string) {
    const nextValue = field === "cep" ? formatCep(value) : value;
    setValues((current) => ({ ...current, [field]: nextValue }));
    setFieldErrors((current) => ({ ...current, [field]: [] }));
  }

  async function lookupCep() {
    const digits = values.cep.replace(/\D/g, "");
    if (!digits) return;
    if (digits.length !== 8) {
      setCepStatus("Digite os 8 números do CEP para consultar.");
      return;
    }
    setCepStatus("Consultando CEP…");
    try {
      const result = await lookupViaCep(digits);
      if (!result) {
        setCepStatus("CEP não encontrado. Você pode preencher o endereço manualmente.");
        return;
      }
      setValues((current) => ({ ...current, ...result }));
      setCepStatus("Endereço preenchido pelo ViaCEP. Confira os dados antes de salvar.");
    } catch {
      setCepStatus("ViaCEP indisponível. Você pode preencher o endereço manualmente.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});
    setError("");
    try {
      if (editingId) await auth.updateAddress(editingId, values);
      else await auth.createAddress(values);
      notify("success", editingId ? "Endereço atualizado." : "Endereço cadastrado.");
      setFormOpen(false);
      await loadAddresses();
      onChange?.();
    } catch (reason) {
      notify("error", reason instanceof ApiError ? reason.message : "Não foi possível salvar o endereço.");
      if (reason instanceof ApiError) {
        setFieldErrors(reason.fieldErrors);
        setError(reason.message);
      } else setError("Não foi possível salvar o endereço. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(address: Address) {
    if (!window.confirm(`Tem certeza de que deseja excluir o endereço “${address.apelido}”? Essa ação não pode ser desfeita.`)) {
      notify("info", "Exclusão cancelada.");
      return;
    }
    setError("");
    try {
      await auth.deleteAddress(address.id);
      notify("success", "Endereço excluído.");
      await loadAddresses();
      onChange?.();
    } catch (reason) {
      notify("error", reason instanceof ApiError ? reason.message : "Não foi possível excluir o endereço.");
      setError(reason instanceof ApiError ? reason.message : "Não foi possível excluir o endereço.");
    }
  }

  const inputClass = "w-full rounded-lg border border-marrom/20 bg-branco px-4 py-3 text-preto focus-visible:outline-2 focus-visible:outline-terracota";
  const field = (name: keyof AddressInput, label: string, options: { required?: boolean; autoComplete?: string; inputMode?: "text" | "numeric" } = {}) => (
    <label className="block space-y-1.5 text-sm font-bold text-marrom" key={name}>
      {label}
      <input id={`address-${name}`} className={inputClass} value={values[name]} required={options.required} autoComplete={options.autoComplete} inputMode={options.inputMode} maxLength={name === "cep" ? 9 : undefined} placeholder={name === "cep" ? "00000-000" : undefined} aria-invalid={Boolean(fieldErrors[name]?.length)} aria-describedby={fieldErrors[name]?.length ? `address-${name}-error` : undefined} onChange={(event) => update(name, event.target.value)} onBlur={name === "cep" ? lookupCep : undefined} />
      {fieldErrors[name]?.length ? <span id={`address-${name}-error`} className="block font-normal text-terracota">{fieldErrors[name].join(" ")}</span> : null}
    </label>
  );

  return (
    <section aria-labelledby="addresses-heading" className="border-t border-marrom/10 pt-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="addresses-heading" className="heading-section">Meus endereços</h2>
          <p className="mt-2 text-sm text-preto/65">Salve sua residência e os locais onde os animais estão.</p>
        </div>
        {!formOpen && <button type="button" onClick={openNew} className="inline-flex items-center gap-2 rounded-full bg-terracota px-5 py-2.5 text-sm font-bold text-white hover:bg-terracota-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota"><Plus size={18} aria-hidden="true" /> Adicionar endereço</button>}
      </div>

      {error && <p role="alert" className="mt-4 rounded-lg bg-terracota/10 px-4 py-3 text-sm text-terracota">{error}</p>}
      {loading ? <p role="status" className="mt-5 text-sm text-preto/65">Carregando endereços…</p> : addresses.length === 0 && !formOpen ? <p className="mt-5 rounded-xl border border-dashed border-marrom/25 bg-branco/60 p-5 text-sm text-preto/70">Nenhum endereço salvo. Adicione um para selecionar o local de um animal.</p> : null}

      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {addresses.map((address) => <li key={address.id} className="rounded-xl border border-marrom/10 bg-branco p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 gap-3">
              <MapPin className="mt-0.5 shrink-0 text-terracota" size={19} aria-hidden="true" />
              <div className="min-w-0">
                <h3 className="font-bold text-marrom">{address.apelido}</h3>
                <p className="mt-1 text-sm text-preto/75">{address.logradouro}{address.numero ? `, ${address.numero}` : ""}{address.complemento ? ` — ${address.complemento}` : ""}</p>
                <p className="text-sm text-preto/65">{[address.bairro, address.cidade, address.uf].filter(Boolean).join(" · ") || "Complete os dados deste endereço"}</p>
                {address.cep && <p className="mt-1 text-xs text-preto/55">CEP {formatCep(address.cep)}</p>}
              </div>
            </div>
            <div className="flex shrink-0 gap-1">
              <button type="button" aria-label={`Editar ${address.apelido}`} onClick={() => openEdit(address)} className="rounded-lg p-2 text-marrom hover:bg-creme focus-visible:outline-2 focus-visible:outline-terracota"><Pencil size={17} aria-hidden="true" /></button>
              <button type="button" aria-label={`Excluir ${address.apelido}`} onClick={() => void remove(address)} className="rounded-lg p-2 text-terracota hover:bg-terracota/10 focus-visible:outline-2 focus-visible:outline-terracota"><Trash2 size={17} aria-hidden="true" /></button>
            </div>
          </div>
        </li>)}
      </ul>

      {formOpen && <form onSubmit={submit} className="mt-5 rounded-2xl border border-marrom/10 bg-branco p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h3 className="heading-card">{editingId ? "Editar endereço" : "Novo endereço"}</h3>
          <button type="button" aria-label="Cancelar edição do endereço" onClick={() => setFormOpen(false)} className="rounded-lg p-2 text-marrom hover:bg-creme focus-visible:outline-2 focus-visible:outline-terracota"><X size={19} aria-hidden="true" /></button>
        </div>
        {error && <p role="alert" className="mb-4 rounded-lg bg-terracota/10 px-4 py-3 text-sm text-terracota">{error}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          {field("apelido", "Apelido (ex.: Casa ou Local do animal)", { required: true })}
          {field("cep", "CEP", { required: true, inputMode: "numeric", autoComplete: "postal-code" })}
          {field("logradouro", "Logradouro", { required: true, autoComplete: "street-address" })}
          {field("numero", "Número (ou S/N)", { required: true })}
          {field("complemento", "Complemento (opcional)")}
          {field("bairro", "Bairro", { required: true, autoComplete: "address-level3" })}
          {field("cidade", "Cidade", { required: true, autoComplete: "address-level2" })}
          {field("uf", "UF", { required: true, autoComplete: "address-level1" })}
        </div>
        <p className="mt-3 text-xs text-preto/60">Ao sair do campo CEP, buscamos os dados no ViaCEP. Se a consulta não encontrar o endereço, preencha os campos manualmente.</p>
        {cepStatus && <p role="status" className="mt-3 text-sm text-preto/65">{cepStatus}</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          <button disabled={saving} className="rounded-full bg-terracota px-6 py-3 font-bold text-white hover:bg-terracota-dark disabled:opacity-60">{saving ? "Salvando…" : "Salvar endereço"}</button>
          <button type="button" onClick={() => setFormOpen(false)} className="rounded-full px-5 py-3 font-semibold text-marrom hover:bg-creme">Cancelar</button>
        </div>
      </form>}
    </section>
  );
}
