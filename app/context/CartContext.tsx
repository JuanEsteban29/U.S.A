"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

export type CartItem = {
  id: number;
  nombre: string;
  precio: number;
  imagen: string;
  cantidad: number;
};

type CartContextType = {
  carrito: CartItem[];
  loading: boolean;
  totalItems: number;
  totalPrecio: number;
  isCartOpen: boolean;
  toastMessage: string | null;
  agregarAlCarrito: (producto: Omit<CartItem, "cantidad">, cantidad?: number) => Promise<void>;
  eliminarDelCarrito: (id: number) => Promise<void>;
  aumentarCantidad: (id: number) => Promise<void>;
  disminuirCantidad: (id: number) => Promise<void>;
  vaciarCarrito: () => Promise<void>;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  hideToast: () => void;
};

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { showToast: triggerToast } = useToast();
  const [carrito, setCarrito] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Cargar ítems del carrito asociados al usuario actual desde Supabase
  async function fetchCarrito() {
    if (!user) {
      setCarrito([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("carrito")
        .select("id, producto_id, cantidad, productos(id, nombre, precio, imagen)")
        .eq("cliente_id", user.id);

      if (error) {
        console.error("Supabase Error:", error);
        return;
      }

      const itemsMapeados: CartItem[] = (data || []).map((row: any) => ({
        id: row.productos?.id || row.producto_id,
        nombre: row.productos?.nombre || "Producto",
        precio: row.productos?.precio || 0,
        imagen: row.productos?.imagen || "/images/laptop.png",
        cantidad: row.cantidad,
      }));

      setCarrito(itemsMapeados);
    } catch (e) {
      console.error("Error inesperado al cargar carrito:", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCarrito();
  }, [user]);

  const showToast = (message: string, type: "success" | "delete" | "error" = "success") => {
    setToastMessage(message);
    triggerToast(message, type);
  };

  const hideToast = () => {
    setToastMessage(null);
  };

  // Agregar o incrementar en Supabase con cliente_id
  async function agregarAlCarrito(producto: Omit<CartItem, "cantidad">, cantidadToAdd: number = 1) {
    if (!user) {
      showToast("Inicia sesión para guardar productos en tu carrito");
      return;
    }

    try {
      const existe = carrito.find((item) => item.id === producto.id);

      if (existe) {
        const nuevaCantidad = existe.cantidad + cantidadToAdd;
        const { error } = await supabase
          .from("carrito")
          .update({ cantidad: nuevaCantidad })
          .eq("cliente_id", user.id)
          .eq("producto_id", producto.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("carrito")
          .insert({ cliente_id: user.id, producto_id: producto.id, cantidad: cantidadToAdd });

        if (error) throw error;
      }

      await fetchCarrito();
      showToast(`¡"${producto.nombre}" añadido al carrito!`);
    } catch (e) {
      console.error("Error al agregar al carrito en Supabase:", e);
      showToast(`Error al agregar "${producto.nombre}"`);
    }
  }

  // Eliminar producto de Supabase
  async function eliminarDelCarrito(id: number) {
    if (!user) return;
    try {
      const item = carrito.find((i) => i.id === id);
      const { error } = await supabase
        .from("carrito")
        .delete()
        .eq("cliente_id", user.id)
        .eq("producto_id", id);

      if (error) throw error;

      await fetchCarrito();
      if (item) {
        showToast(`"${item.nombre}" eliminado del carrito`);
      }
    } catch (e) {
      console.error("Error al eliminar del carrito en Supabase:", e);
    }
  }

  // Aumentar cantidad en Supabase
  async function aumentarCantidad(id: number) {
    if (!user) return;
    try {
      const item = carrito.find((i) => i.id === id);
      if (!item) return;

      const { error } = await supabase
        .from("carrito")
        .update({ cantidad: item.cantidad + 1 })
        .eq("cliente_id", user.id)
        .eq("producto_id", id);

      if (error) throw error;
      await fetchCarrito();
    } catch (e) {
      console.error("Error al aumentar cantidad en Supabase:", e);
    }
  }

  // Disminuir cantidad en Supabase
  async function disminuirCantidad(id: number) {
    if (!user) return;
    try {
      const item = carrito.find((i) => i.id === id);
      if (!item) return;

      if (item.cantidad > 1) {
        const { error } = await supabase
          .from("carrito")
          .update({ cantidad: item.cantidad - 1 })
          .eq("cliente_id", user.id)
          .eq("producto_id", id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("carrito")
          .delete()
          .eq("cliente_id", user.id)
          .eq("producto_id", id);

        if (error) throw error;
      }

      await fetchCarrito();
    } catch (e) {
      console.error("Error al disminuir cantidad en Supabase:", e);
    }
  }

  // Vaciar todos los ítems de Supabase para el usuario actual
  async function vaciarCarrito() {
    if (!user) {
      setCarrito([]);
      return;
    }

    try {
      const { error } = await supabase
        .from("carrito")
        .delete()
        .eq("cliente_id", user.id);

      if (error) throw error;

      setCarrito([]);
      showToast("Carrito vaciado correctamente");
    } catch (e) {
      console.error("Error al vaciar carrito en Supabase:", e);
    }
  }

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);
  const toggleCart = () => setIsCartOpen((prev) => !prev);

  const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const totalPrecio = carrito.reduce(
    (acc, item) => acc + item.precio * item.cantidad,
    0
  );

  return (
    <CartContext.Provider
      value={{
        carrito,
        loading,
        totalItems,
        totalPrecio,
        isCartOpen,
        toastMessage,
        agregarAlCarrito,
        eliminarDelCarrito,
        aumentarCantidad,
        disminuirCantidad,
        vaciarCarrito,
        openCart,
        closeCart,
        toggleCart,
        hideToast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe ser usado dentro de un CartProvider");
  }
  return context;
}