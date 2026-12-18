import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import { ApiError } from "../lib/api";
import { auth, type UserProfileUpdate } from "../lib/auth";
import { routes } from "../lib/routes";
import { useAuth } from "../lib/useAuth";
import AddressManager from "../components/AddressManager";
import { useToast } from "../lib/useToast";

export default function ProfileEditPage() {
  const { user, refreshUser } = useAuth();
  const isAdminPath = useLocation().pathname.startsWith("/admin/");
  const isAdminPanel = user?.perfil === "ADMINISTRADOR" || isAdminPath;
  const profileRoute = isAdminPanel ? routes.adminProfile : routes.profile;
  const navigate = useNavigate();
  const { notify } = useToast();
  const [values, setValues] = useState<UserProfileUpdate>({ nome: "", telefone: "" });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    auth.profile().then((profile) => {
      if (active) setValues({ nome: profile.nome, telefone: profile.telefone });
    }).catch(() => { if (active) setMessage("Não foi possível carregar seu perfil."); });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setErrors({}); setMessage("");
    try {
      await auth.updateProfile(values);
      await refreshUser();
      notify("success", "Seus dados foram atualizados.");
      navigate(profileRoute, { state: { message: "Seus dados foram atualizados." } });
    } catch (error) {
      notify("error", error instanceof ApiError ? error.message : "Não foi possível salvar. Tente novamente.");
      if (error instanceof ApiError) { setErrors(error.fieldErrors); setMessage(error.message); }
      else setMessage("Não foi possível salvar. Tente novamente.");
    } finally { setSaving(false); }
  }

  const inputClass = "w-full rounded-lg border border-marrom/20 bg-branco px-4 py-3 text-preto focus-visible:outline-2 focus-visible:outline-terracota";
  const fieldError = (name: keyof UserProfileUpdate) => errors[name]?.join(" ");
  return (
    <section className="min-h-screen bg-creme px-4 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <Link to={profileRoute} className="inline-flex items-center gap-2 text-sm font-bold text-terracota hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracota"><ArrowLeft size={18} aria-hidden="true" /> Voltar ao perfil</Link>
        <h1 className="heading-page mt-6">Editar perfil</h1>
        <p className="body-copy mt-2">Atualize as informações de contato da sua conta.</p>
        <form onSubmit={submit} className="mt-8 space-y-5 rounded-2xl border border-marrom/10 bg-branco p-6 sm:p-9">
          {message && <p role="status" className="rounded-lg bg-laranja-claro px-4 py-3 text-sm font-medium text-marrom">{message}</p>}
          <label className="block space-y-1.5 text-sm font-bold text-marrom">Nome completo
            <input className={inputClass} value={values.nome ?? ""} onChange={(e) => setValues((v) => ({ ...v, nome: e.target.value }))} required aria-invalid={Boolean(fieldError("nome"))} />
            {fieldError("nome") && <span className="block font-normal text-terracota">{fieldError("nome")}</span>}
          </label>
          <label className="block space-y-1.5 text-sm font-bold text-marrom">Telefone
            <input className={inputClass} type="tel" autoComplete="tel" value={values.telefone ?? ""} onChange={(e) => setValues((v) => ({ ...v, telefone: e.target.value }))} aria-invalid={Boolean(fieldError("telefone"))} />
            {fieldError("telefone") && <span className="block font-normal text-terracota">{fieldError("telefone")}</span>}
          </label>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button disabled={saving} className="rounded-full bg-terracota px-6 py-3 font-bold text-white hover:bg-terracota-dark disabled:opacity-60">{saving ? "Salvando…" : "Salvar alterações"}</button>
            <Link to={profileRoute} className="rounded-full px-5 py-3 font-semibold text-marrom hover:bg-creme">Cancelar</Link>
          </div>
        </form>
        <div id="enderecos" className="mt-8 scroll-mt-6 rounded-2xl border border-marrom/10 bg-branco p-6 sm:p-9">
          <AddressManager onChange={() => { void refreshUser(); }} />
        </div>
      </div>
    </section>
  );
}
