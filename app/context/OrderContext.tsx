"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { CartItem } from "./CartContext";

export type OrderDetails = {
  id: string; // Ej: ORD-20260730-1842
  fecha: string;
  cliente: {
    nombreCompleto: string;
    email: string;
    telefono: string;
    direccion: string;
    ciudad: string;
    estadoProvincia: string;
    codigoPostal: string;
    notasPedido?: string;
  };
  metodoPago: "tarjeta" | "paypal" | "whatsapp" | "transferencia" | "pago_contra_entrega" | string;
  items: CartItem[];
  subtotal: number;
  impuestos: number;
  envio: number;
  total: number;
};

type OrderContextType = {
  ultimaOrden: OrderDetails | null;
  guardarOrden: (orden: OrderDetails) => void;
  generarNumeroOrden: () => string;
};

const OrderContext = createContext<OrderContextType | null>(null);

const STORAGE_KEY = "luxora_last_completed_order";

export function OrderProvider({ children }: { children: ReactNode }) {
  const [ultimaOrden, setUltimaOrden] = useState<OrderDetails | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUltimaOrden(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Error al cargar orden de localStorage", e);
    }
  }, []);

  const guardarOrden = (orden: OrderDetails) => {
    setUltimaOrden(orden);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orden));
    } catch (e) {
      console.error("Error al guardar orden en localStorage", e);
    }
  };

  const generarNumeroOrden = (): string => {
    const fecha = new Date();
    const YYYY = fecha.getFullYear();
    const MM = String(fecha.getMonth() + 1).padStart(2, "0");
    const DD = String(fecha.getDate()).padStart(2, "0");
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `LUX-${YYYY}${MM}${DD}-${randomNum}`;
  };

  return (
    <OrderContext.Provider
      value={{
        ultimaOrden,
        guardarOrden,
        generarNumeroOrden,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrder() {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error("useOrder debe ser usado dentro de un OrderProvider");
  }
  return context;
}
