import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Eye } from "lucide-react";
import type { AnimalModerationAction } from "../lib/animals";

type ModerationDialogProps = {
  open: boolean;
  animalName: string;
  action: AnimalModerationAction;
  onCancel: () => void;
  onConfirm: (justificativa: string) => Promise<boolean>;
};

const actionCopy: Record<
  AnimalModerationAction,
  { title: string; button: string; impact: string; placeholder: string }
> = {
  OCULTAR: {
    title: "Ocultar anúncio",
    button: "Ocultar anúncio",
    impact:
      "O anúncio deixará de aparecer na vitrine pública, mas continuará nos painéis e poderá ser reexibido depois.",
    placeholder: "Explique o motivo de ocultar o anúncio.",
  },
  REEXIBIR: {
    title: "Reexibir anúncio",
    button: "Reexibir na vitrine",
    impact: "O anúncio voltará a aparecer na vitrine pública.",
    placeholder: "Explique o motivo de o anúncio voltar à vitrine.",
  },
  REMOVER: {
    title: "Remover anúncio",
    button: "Remover definitivamente",
    impact:
      "O anúncio será removido da vitrine e ficará marcado como removido. Esta ação é definitiva e não pode ser desfeita.",
    placeholder: "Explique o motivo de remover o anúncio definitivamente.",
  },
};

export default function ModerationDialog({ open, animalName, action, onCancel, onConfirm }: ModerationDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [justificativa, setJustificativa] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open, action]);

  async function confirm() {
    const reason = justificativa.trim();
    if (!reason || submitting) return;
    setSubmitting(true);
    try {
      if (await onConfirm(reason)) dialogRef.current?.close();
    } finally {
      setSubmitting(false);
    }
  }

  const copy = actionCopy[action];
  const positive = action === "REEXIBIR";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="moderation-dialog-title"
      aria-describedby="moderation-dialog-description"
      onCancel={(event) => { event.preventDefault(); if (!submitting) onCancel(); }}
      onClose={() => setJustificativa("")}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-marrom/15 bg-branco p-0 text-preto shadow-2xl backdrop:bg-marrom/45 backdrop:backdrop-blur-[2px]"
    >
      <form onSubmit={(event) => { event.preventDefault(); void confirm(); }} className="p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span
            className={`flex size-11 shrink-0 items-center justify-center rounded-full ${
              positive ? "bg-marrom/10 text-marrom" : "bg-terracota/10 text-terracota"
            }`}
          >
            {positive ? (
              <Eye size={21} aria-hidden="true" />
            ) : (
              <AlertTriangle size={21} aria-hidden="true" />
            )}
          </span>
          <div>
            <h2 id="moderation-dialog-title" className="heading-card text-xl">{copy.title} de {animalName}?</h2>
            <p id="moderation-dialog-description" className="mt-3 text-sm leading-relaxed text-preto/75">{copy.impact} A ação será registrada no histórico de moderação.</p>
          </div>
        </div>
        <label htmlFor="moderation-justification" className="mt-6 block text-sm font-bold text-marrom">Justificativa obrigatória</label>
        <textarea
          id="moderation-justification"
          required
          minLength={1}
          maxLength={2000}
          value={justificativa}
          onChange={(event) => setJustificativa(event.target.value)}
          disabled={submitting}
          rows={4}
          placeholder={copy.placeholder}
          className="mt-2 w-full resize-y rounded-lg border border-marrom/25 bg-white px-3 py-2.5 text-sm text-preto placeholder:text-preto/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom disabled:opacity-60"
        />
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" disabled={submitting} onClick={onCancel} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-marrom/20 px-5 py-2.5 text-sm font-bold text-marrom hover:bg-laranja-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom disabled:opacity-60">Cancelar</button>
          <button
            type="submit"
            disabled={submitting || !justificativa.trim()}
            className={`inline-flex min-h-11 items-center justify-center rounded-lg px-5 py-2.5 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
              positive
                ? "bg-marrom hover:bg-marrom-dark focus-visible:outline-marrom"
                : "bg-terracota hover:bg-terracota-dark focus-visible:outline-terracota"
            }`}
          >
            {submitting ? "Registrando…" : copy.button}
          </button>
        </div>
      </form>
    </dialog>
  );
}
