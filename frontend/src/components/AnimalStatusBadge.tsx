import {
  ArchiveX,
  BadgeCheck,
  CircleX,
  Clock,
  Eye,
  EyeOff,
  HeartHandshake,
} from "lucide-react";
import type {
  AnimalPublicationStatus,
  AnimalRegistrationStatus,
} from "../lib/animals";

/**
 * Rótulos e representação visual dos status do animal.
 *
 * Fonte única usada pelas listas de contribuintes e administração e pela página
 * de detalhes. Cada status combina ícone e texto — o texto nunca depende da cor,
 * e as cores vêm apenas dos tokens do tema.
 */

const registrationStatusLabels: Record<AnimalRegistrationStatus, string> = {
  AGUARDANDO_APROVACAO: "Aguardando aprovação",
  APROVADO: "Aprovado",
  REJEITADO: "Rejeitado",
};

const publicationStatusLabels: Record<AnimalPublicationStatus, string> = {
  PUBLICADO: "Na vitrine",
  OCULTO: "Fora da vitrine",
  REMOVIDO: "Retirado",
  ADOTADO: "Adoção concluída",
};

const registrationIcons = {
  AGUARDANDO_APROVACAO: Clock,
  APROVADO: BadgeCheck,
  REJEITADO: CircleX,
} satisfies Record<AnimalRegistrationStatus, typeof Clock>;

const publicationIcons = {
  PUBLICADO: Eye,
  OCULTO: EyeOff,
  REMOVIDO: ArchiveX,
  ADOTADO: HeartHandshake,
} satisfies Record<AnimalPublicationStatus, typeof Eye>;

const registrationTones: Record<AnimalRegistrationStatus, string> = {
  AGUARDANDO_APROVACAO: "border-laranja/50 bg-laranja-claro text-marrom",
  APROVADO: "border-marrom bg-marrom text-white",
  REJEITADO: "border-terracota bg-terracota text-white",
};

const publicationTones: Record<AnimalPublicationStatus, string> = {
  PUBLICADO: "border-marrom/35 bg-branco text-marrom",
  OCULTO: "border-marrom/20 bg-creme text-preto/70",
  REMOVIDO: "border-terracota/35 bg-terracota/5 text-terracota",
  ADOTADO: "border-marrom/25 bg-marrom/10 text-marrom",
};

type BadgeSize = "sm" | "md";

function badgeClass(tone: string, size: BadgeSize) {
  const metrics =
    size === "sm" ? "gap-1.5 px-2.5 py-1 text-xs" : "gap-2 px-3.5 py-1.5 text-sm";
  return `inline-flex items-center rounded-full border font-bold ${metrics} ${tone}`;
}

export function RegistrationStatusBadge({
  status,
  size = "md",
}: {
  status: AnimalRegistrationStatus;
  size?: BadgeSize;
}) {
  const Icon = registrationIcons[status];
  return (
    <span className={badgeClass(registrationTones[status], size)}>
      <Icon size={size === "sm" ? 14 : 16} aria-hidden="true" />
      {registrationStatusLabels[status]}
    </span>
  );
}

export function PublicationStatusBadge({
  status,
  size = "md",
}: {
  status: AnimalPublicationStatus;
  size?: BadgeSize;
}) {
  const Icon = publicationIcons[status];
  return (
    <span className={badgeClass(publicationTones[status], size)}>
      <Icon size={size === "sm" ? 14 : 16} aria-hidden="true" />
      {publicationStatusLabels[status]}
    </span>
  );
}
