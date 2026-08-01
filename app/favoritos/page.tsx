"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import { useFavorites } from "../context/FavoritesContext";
import { supabase } from "@/lib/supabase";
import { Product } from "@/app/types/product";
import { Heart, ArrowLeft, ShoppingBag } from "lucide-react";

export default function FavoritosPage() {
  const { favoritos, loading: contextLoading } = useFavorites();
  const [productosFavoritos, setProductosFavoritos] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFavoritos() {
      if (favoritos.length === 0) {
        setProductosFavoritos([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("productos")
          .select("*")
          .in("id", favoritos);

        if (error) {
          throw error;
        }

        setProductosFavoritos(data || []);
      } catch (err) {
        console.error("Error cargando favoritos de Supabase:", err);
      } finally {
        setLoading(false);
      }
    }

    if (!contextLoading) {
      fetchFavoritos();
    }
  }, [favoritos, contextLoading]);

  return (
    <>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12 flex-1 w-full min-h-[70vh]">
        {/* Breadcrumb */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/catalogo"
            className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-blue-700 transition"
          >
            <ArrowLeft size={18} /> Explorar catálogo
          </Link>
        </div>

        {/* Header */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-6">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 flex items-center gap-3">
              <Heart className="text-red-500 fill-red-500" size={36} />
              Mis Productos Favoritos
            </h1>
            <p className="text-gray-500 text-lg mt-2">
              Guarda tus artículos preferidos para comprarlos cuando quieras.
            </p>
          </div>

          <span className="self-start md:self-auto bg-red-100 text-red-700 font-bold px-4 py-2 rounded-full text-sm">
            {productosFavoritos.length} {productosFavoritos.length === 1 ? "producto guardado" : "productos guardados"}
          </span>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 animate-pulse space-y-4">
                <div className="w-full h-56 bg-gray-200 rounded-2xl" />
                <div className="h-6 bg-gray-200 rounded-lg w-3/4" />
                <div className="h-4 bg-gray-200 rounded-lg w-1/2" />
              </div>
            ))}
          </div>
        )}

        {/* Contenido */}
        {!loading && productosFavoritos.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-lg border border-gray-100 max-w-xl mx-auto my-12">
            <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart size={48} />
            </div>

            <h2 className="text-3xl font-extrabold text-gray-900">
              No tienes favoritos guardados
            </h2>

            <p className="text-gray-500 mt-3 text-lg max-w-md mx-auto">
              Haz clic en el ícono de corazón en cualquier producto para guardarlo en tu lista de deseos.
            </p>

            <Link href="/catalogo">
              <button className="mt-8 bg-blue-700 hover:bg-blue-800 text-white font-bold px-8 py-4 rounded-2xl transition shadow-lg hover:shadow-blue-200 flex items-center gap-2 mx-auto">
                <ShoppingBag size={20} /> Explorar Productos
              </button>
            </Link>
          </div>
        ) : null}

        {!loading && productosFavoritos.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {productosFavoritos.map((producto) => (
              <ProductCard
                key={producto.id}
                id={producto.id}
                nombre={producto.nombre}
                precio={producto.precio}
                precio_anterior={producto.precio_anterior ?? producto.precioAnterior}
                descuento={producto.descuento}
                rating={producto.rating}
                reviews={producto.reviews}
                envio={producto.envio}
                imagen={producto.imagen}
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
