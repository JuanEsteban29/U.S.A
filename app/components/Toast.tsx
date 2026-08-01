"use client";

import { useEffect } from "react";
import { useCart } from "../context/CartContext";
import { CheckCircle2, X } from "lucide-react";

export default function Toast() {
  const { toastMessage, hideToast, openCart } = useCart();

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => {
        hideToast();
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage, hideToast]);

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce-in max-w-md bg-gray-900 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-4 border border-gray-700">
      <div className="flex items-center gap-3">
        <CheckCircle2 className="text-green-400 shrink-0" size={24} />
        <p className="text-sm font-medium">{toastMessage}</p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            hideToast();
            openCart();
          }}
          className="text-xs bg-yellow-400 hover:bg-yellow-500 text-black font-bold px-3 py-1.5 rounded-lg transition"
        >
          Ver Carrito
        </button>

        <button
          onClick={hideToast}
          className="text-gray-400 hover:text-white p-1 transition"
          aria-label="Cerrar notificación"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
}
