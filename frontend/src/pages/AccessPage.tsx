import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { ApiError } from "../lib/api";
import { useAuth } from "../lib/useAuth";
import { routes } from "../lib/routes";
import { useToast } from "../lib/useToast";

type Mode = "login" | "register";

export default function AccessPage({ mode }: { mode: Mode }) {
  const { user, loading, login, register } = useAuth();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [values, setValues] = useState({ nome: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === "register";

  if (user) return <Navigate to={user.perfil === "ADMINISTRADOR" ? routes.adminProfile : routes.myAnimals} replace />;
  if (loading) return <p className="mx-auto max-w-6xl px-4 py-16 text-preto/70" role="status">Carregando…</p>;

  const change = (field: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: [] }));
    setMessage("");
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrors({});
    setMessage("");
    try {
      const signedInUser = isRegister
        ? await register(values)
        : await login({ email: values.email, password: values.password });
      notify("success", isRegister ? "Conta criada com sucesso." : "Acesso realizado com sucesso.");
      navigate(signedInUser.perfil === "ADMINISTRADOR" ? routes.adminProfile : routes.myAnimals, { replace: true });
    } catch (error) {
      notify("error", error instanceof ApiError ? error.message : "Não foi possível concluir. Tente novamente.");
      if (error instanceof ApiError) {
        setErrors(error.fieldErrors);
        setMessage(error.message);
      } else setMessage("Não foi possível concluir. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = "w-full rounded-lg border border-marrom/20 bg-branco px-4 py-3 text-preto placeholder:text-preto/40 focus-visible:outline-2 focus-visible:outline-terracota";
  const fieldError = (field: string) => errors[field]?.join(" ");

  return (
    <section className="bg-creme px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-marrom/10 bg-branco shadow-sm md:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col justify-between bg-marrom p-8 text-creme sm:p-10">
          <div>
            <p className="mb-5 text-sm font-bold text-laranja">Patinhas Unidas</p>
            <h1 className="heading-page text-creme">{isRegister ? "Faça parte do cuidado" : "Que bom ter você de volta"}</h1>
            <p className="mt-4 max-w-sm leading-relaxed text-creme/80">
              {isRegister
                ? "Crie sua conta para cadastrar animais e acompanhar sua contribuição."
                : "Entre para acompanhar seu perfil e os animais que você cadastrou."}
            </p>
          </div>
          <p className="mt-10 border-t border-creme/20 pt-5 text-sm text-creme/70">
            A adoção começa com cuidado, informação e responsabilidade.
          </p>
        </div>

        <div className="p-6 sm:p-10">
          <h2 className="heading-section text-3xl">{isRegister ? "Criar conta" : "Entrar"}</h2>
          <p className="mt-2 text-sm text-preto/65">
            {isRegister ? "Preencha seus dados para continuar." : "Use o e-mail e a senha da sua conta."}
          </p>
          {message && <p role="alert" className="mt-5 rounded-lg bg-terracota/10 px-4 py-3 text-sm font-medium text-terracota">{message}</p>}

          <form className="mt-6 space-y-5" onSubmit={submit} noValidate>
            {isRegister && (
              <label className="block space-y-1.5 text-sm font-bold text-marrom">
                Nome completo
                <input className={inputClass} autoComplete="name" value={values.nome} onChange={(event) => change("nome", event.target.value)} required aria-invalid={Boolean(fieldError("nome"))} aria-describedby={fieldError("nome") ? "nome-error" : undefined} />
                {fieldError("nome") && <span id="nome-error" className="block font-normal text-terracota">{fieldError("nome")}</span>}
              </label>
            )}
            <label className="block space-y-1.5 text-sm font-bold text-marrom">
              E-mail
              <input className={inputClass} type="email" autoComplete="email" value={values.email} onChange={(event) => change("email", event.target.value)} required aria-invalid={Boolean(fieldError("email"))} aria-describedby={fieldError("email") ? "email-error" : undefined} />
              {fieldError("email") && <span id="email-error" className="block font-normal text-terracota">{fieldError("email")}</span>}
            </label>
            <label className="block space-y-1.5 text-sm font-bold text-marrom">
              Senha
              <input className={inputClass} type="password" autoComplete={isRegister ? "new-password" : "current-password"} value={values.password} onChange={(event) => change("password", event.target.value)} required aria-invalid={Boolean(fieldError("password"))} aria-describedby={fieldError("password") ? "password-error" : undefined} />
              {fieldError("password") && <span id="password-error" className="block font-normal text-terracota">{fieldError("password")}</span>}
            </label>
            <button disabled={submitting} className="w-full rounded-full bg-terracota px-5 py-3 font-bold text-white transition hover:bg-terracota-dark disabled:cursor-wait disabled:opacity-60">
              {submitting ? "Aguarde…" : isRegister ? "Criar minha conta" : "Entrar"}
            </button>
          </form>

          <p className="mt-6 text-sm text-preto/70">
            {isRegister ? "Já tem uma conta? " : "Ainda não tem conta? "}
            <Link className="font-bold text-terracota underline underline-offset-4" to={isRegister ? routes.login : routes.register}>
              {isRegister ? "Entre aqui" : "Cadastre-se"}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
