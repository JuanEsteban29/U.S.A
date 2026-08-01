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

type FavoritesContextType = {
  favoritos: number[];
  loading: boolean;
  toggleFavorito: (id: number) => Promise<void>;
  esFavorito: (id: number) => boolean;
  totalFavoritos: number;
};

const FavoritesContext = createContext<FavoritesContextType | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [favoritos, setFavoritos] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  // Obtener la lista de favoritos asociados al usuario actual desde Supabase
  async function fetchFavoritos() {
    if (!user) {
      setFavoritos([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("favoritos")
        .select("producto_id")
        .eq("cliente_id", user.id);

      if (error) {
        console.error("Supabase Error:", error);
        return;
      }

      setFavoritos((data || []).map((row: any) => row.producto_id));
    } catch (e: any) {
      console.error("Supabase Error:", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchFavoritos();
  }, [user]);

  // Alternar favorito (agregar o eliminar) en Supabase para el usuario actual
  const toggleFavorito = async (id: number) => {
    if (!user) {
      showToast("Inicia sesión para guardar productos en tus favoritos", "info");
      return;
    }

    try {
      const isFav = favoritos.includes(id);

      if (isFav) {
        // Eliminar de Supabase
        const { error } = await supabase
          .from("favoritos")
          .delete()
          .eq("cliente_id", user.id)
          .eq("producto_id", id);

        if (error) {
          console.error("Supabase Error:", error);
          showToast("Error al remover de favoritos", "error");
          return;
        }

        showToast("Producto removido de tus favoritos", "delete");
      } else {
        // Insertar en Supabase
        const { error } = await supabase
          .from("favoritos")
          .insert({ cliente_id: user.id, producto_id: id });

        if (error) {
          console.error("Supabase Error:", error);
          showToast("Error al agregar a favoritos", "error");
          return;
        }

        showToast("¡Producto agregado a tus favoritos!", "favorite");
      }

      await fetchFavoritos();
    } catch (e: any) {
      console.error("Supabase Error:", e);
    }
  };

  const esFavorito = (id: number) => favoritos.includes(id);

  const totalFavoritos = favoritos.length;

  return (
    <FavoritesContext.Provider
      value={{
        favoritos,
        loading,
        toggleFavorito,
        esFavorito,
        totalFavoritos,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error("useFavorites debe ser usado dentro de un FavoritesProvider");
  }
  return context;
}
