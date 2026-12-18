import { createContext } from "react";

export type ToastKind = "success" | "warning" | "error" | "info";
export type ToastContextValue = { notify: (kind: ToastKind, message: string) => void };
export const ToastContext = createContext<ToastContextValue | null>(null);
