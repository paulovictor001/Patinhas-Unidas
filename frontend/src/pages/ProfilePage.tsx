import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { ArrowUpRight, AtSign, MapPin, PawPrint, Pencil, Phone, ShieldCheck, UserRound } from "lucide-react";
import { routes } from "../lib/routes";
import { useAuth } from "../lib/useAuth";
import { auth, type Address } from "../lib/auth";

export default function ProfilePage() {
  const { user } = useAuth();
  const isAdminPath = useLocation().pathname.startsWith("/admin/");
  const isAdminPanel = user?.perfil === "ADMINISTRADOR" || isAdminPath;
  const editRoute = isAdminPanel ? routes.adminEditProfile : routes.editProfile;
  const animalsRoute = isAdminPanel ? routes.adminAnimals : routes.myAnimals;
  const accountType = user?.perfil === "ADMINISTRADOR" ? "Administrador" : "Contribuinte";
  const [addresses, setAddresses] = useState<Address[]>([]);

  useEffect(() => {
    let active = true;
    auth.addresses().then((items) => { if (active) setAddresses(items); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  return (
    <section className="min-h-screen bg-creme px-4 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-start justify-between gap-5 border-b border-marrom/15 pb-8">
          <div className="flex min-w-0 items-center gap-5">
            <div aria-hidden="true" className="grid size-20 shrink-0 place-items-center rounded-full bg-terracota text-3xl font-bold text-white sm:size-24">
              {user?.nome?.trim().charAt(0).toLocaleUpperCase() || <UserRound size={34} />}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-terracota">Meu perfil</p>
              <h1 className="heading-page mt-1 break-words">{user?.nome || "Seu nome"}</h1>
              <p className="mt-2 text-sm text-preto/65">{accountType} na comunidade Patinhas Unidas</p>
            </div>
          </div>
          <Link to={editRoute} aria-label="Editar perfil" title="Editar perfil" className="grid size-11 shrink-0 place-items-center rounded-full border border-marrom/20 bg-branco text-marrom hover:bg-laranja-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota">
            <Pencil size={19} aria-hidden="true" />
          </Link>
        </header>

        <Link to={animalsRoute} className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-marrom/15 bg-branco px-5 py-4 text-marrom transition-colors hover:bg-laranja-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracota">
          <span className="flex items-center gap-3"><PawPrint size={21} className="text-terracota" aria-hidden="true" /><span><span className="block font-bold">{isAdminPanel ? "Animais cadastrados" : "Meus animais"}</span><span className="mt-1 block text-sm font-normal text-preto/65">{isAdminPanel ? "Consulte os cadastros da comunidade" : "Acompanhe seus cadastros e status"}</span></span></span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </Link>

        <section aria-labelledby="about-heading" className="py-8">
          <div className="flex items-center justify-between gap-4">
            <h2 id="about-heading" className="heading-section">Sobre</h2>
            <Link to={editRoute} className="inline-flex items-center gap-1.5 text-sm font-bold text-terracota hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracota">
              Editar perfil <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <dl className="mt-6 divide-y divide-marrom/10 border-y border-marrom/10">
            <div className="flex gap-4 py-5">
              <UserRound className="mt-0.5 shrink-0 text-terracota" size={20} aria-hidden="true" />
              <div><dt className="text-sm font-semibold text-marrom">Nome</dt><dd className="mt-1 text-preto">{user?.nome || "Não informado"}</dd></div>
            </div>
            <div className="flex gap-4 py-5">
              <AtSign className="mt-0.5 shrink-0 text-terracota" size={20} aria-hidden="true" />
              <div><dt className="text-sm font-semibold text-marrom">E-mail</dt><dd className="mt-1 break-all text-preto">{user?.email || "Não informado"}</dd></div>
            </div>
            <div className="flex gap-4 py-5">
              <Phone className="mt-0.5 shrink-0 text-terracota" size={20} aria-hidden="true" />
              <div><dt className="text-sm font-semibold text-marrom">Telefone</dt><dd className="mt-1 text-preto">{user?.telefone || "Não informado"}</dd></div>
            </div>
            <div className="flex gap-4 py-5">
              <MapPin className="mt-0.5 shrink-0 text-terracota" size={20} aria-hidden="true" />
              <div className="min-w-0"><dt className="text-sm font-semibold text-marrom">Endereços</dt><dd className="mt-1 text-preto">{addresses.length ? <ul className="space-y-2">{addresses.map((address) => <li key={address.id}><span className="font-semibold">{address.apelido}:</span> {address.logradouro}{address.numero ? `, ${address.numero}` : ""} — {[address.bairro, address.cidade, address.uf].filter(Boolean).join(" / ")}</li>)}</ul> : "Nenhum endereço cadastrado"}</dd></div>
            </div>
            <div className="flex gap-4 py-5">
              <ShieldCheck className="mt-0.5 shrink-0 text-terracota" size={20} aria-hidden="true" />
              <div><dt className="text-sm font-semibold text-marrom">Tipo de conta</dt><dd className="mt-1 text-preto">{accountType}</dd></div>
            </div>
          </dl>
        </section>
      </div>
    </section>
  );
}
