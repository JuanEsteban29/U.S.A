"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { CheckCircle2, Heart, Trash2, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "favorite" | "delete" | "error" | "info";

export type ToastMessage = {
  id: string;
  message: string;
  type: ToastType;
};

type ToastContextType = {
  showToast: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: ToastType = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Contenedor Flotante de Toasts */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl shadow-2xl border text-sm font-bold animate-slide-up backdrop-blur-md transition-all duration-300 ${
              toast.type === "success"
                ? "bg-slate-900/95 text-white border-slate-800"
                : toast.type === "favorite"
                ? "bg-red-950/95 text-red-100 border-red-800"
                : toast.type === "delete"
                ? "bg-amber-950/95 text-amber-100 border-amber-800"
                : toast.type === "error"
                ? "bg-red-900/95 text-white border-red-700"
                : "bg-slate-900/95 text-white border-slate-800"
            }`}
          >
            <div className="flex items-center gap-3">
              {toast.type === "success" && <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />}
              {toast.type === "favorite" && <Heart size={18} className="text-red-400 fill-current shrink-0" />}
              {toast.type === "delete" && <Trash2 size={18} className="text-amber-400 shrink-0" />}
              {toast.type === "error" && <AlertCircle size={18} className="text-red-400 shrink-0" />}
              {toast.type === "info" && <Info size={18} className="text-blue-400 shrink-0" />}
              <span>{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    // Retorno seguro con fallback vacio para componentes estaticos si fuera necesario
    return {
      showToast: () => {},
    };
  }
  return context;
}
