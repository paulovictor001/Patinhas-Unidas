import { useCallback, useState, type ReactNode } from "react";
import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { ToastContext, type ToastKind } from "../lib/toastContext";

type ToastMessage = { id: number; kind: ToastKind; message: string };
const styles: Record<ToastKind, string> = {
  success: "border-green-800/20 bg-green-50 text-green-950",
  warning: "border-laranja/40 bg-laranja-claro text-marrom-dark",
  error: "border-terracota/20 bg-red-50 text-terracota-dark",
  info: "border-marrom/15 bg-branco text-marrom",
};
const icons = { success: CheckCircle2, warning: TriangleAlert, error: TriangleAlert, info: Info };

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const dismiss = useCallback((id: number) => setToasts((items) => items.filter((item) => item.id !== id)), []);
  const notify = useCallback((kind: ToastKind, message: string) => {
    const id = Date.now() + Math.random();
    setToasts((items) => [...items, { id, kind, message }]);
    window.setTimeout(() => dismiss(id), 5000);
  }, [dismiss]);

  return <ToastContext.Provider value={{ notify }}>
    {children}
    <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3" aria-label="Notificações" aria-live="polite">
      {toasts.map(({ id, kind, message }) => {
        const Icon = icons[kind];
        return <div key={id} role={kind === "error" ? "alert" : "status"} className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-4 shadow-lg ${styles[kind]}`}>
          <Icon size={20} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p className="flex-1 text-sm font-semibold leading-relaxed">{message}</p>
          <button type="button" onClick={() => dismiss(id)} aria-label="Fechar notificação" className="rounded p-1 hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marrom"><X size={16} aria-hidden="true" /></button>
        </div>;
      })}
    </div>
  </ToastContext.Provider>;
}
