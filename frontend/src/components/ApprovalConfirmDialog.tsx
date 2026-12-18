import { useEffect, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";

type ApprovalConfirmDialogProps = {
  open: boolean;
  animalName: string;
  onCancel: () => void;
  onConfirm: () => Promise<boolean>;
};

export default function ApprovalConfirmDialog({ open, animalName, onCancel, onConfirm }: ApprovalConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  async function confirm() {
    if (confirming) return;
    setConfirming(true);
    try {
      if (await onConfirm()) dialogRef.current?.close();
    } finally {
      setConfirming(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="approval-dialog-title"
      aria-describedby="approval-dialog-description"
      onCancel={(event) => { event.preventDefault(); if (!confirming) onCancel(); }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-marrom/15 bg-branco p-0 text-preto shadow-2xl backdrop:bg-marrom/45 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-marrom/10 text-marrom"><ShieldCheck size={21} aria-hidden="true" /></span>
          <div>
            <h2 id="approval-dialog-title" className="heading-card text-xl">Aprovar e publicar {animalName}?</h2>
            <p id="approval-dialog-description" className="mt-3 text-sm leading-relaxed text-preto/75">O cadastro será aprovado e o animal ficará disponível na vitrine pública para adoção.</p>
          </div>
        </div>
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" autoFocus disabled={confirming} onClick={onCancel} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-marrom/20 px-5 py-2.5 text-sm font-bold text-marrom transition-colors hover:bg-laranja-claro focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom disabled:opacity-60">Voltar à análise</button>
          <button type="button" disabled={confirming} onClick={() => void confirm()} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-marrom px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-marrom-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom disabled:cursor-wait disabled:opacity-70">{confirming ? "Aprovando…" : "Confirmar aprovação"}</button>
        </div>
      </div>
    </dialog>
  );
}
