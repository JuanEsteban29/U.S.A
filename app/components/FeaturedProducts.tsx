"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import { useSearch } from "../context/SearchContext";
import { supabase } from "@/lib/supabase";
import { Product } from "@/app/types/product";
import { Search, X, SearchX, AlertCircle } from "lucide-react";

import { coincideBusqueda } from "@/lib/normalizeText";

export default function FeaturedProducts() {
  const { busqueda, limpiarBusqueda } = useSearch();
  const [productos, setProductos] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchProductos() {
      try {
        setLoading(true);
        setErrorMsg(null);

        const fetchPromise = supabase
          .from("productos")
          .select("*")
          .order("id", { ascending: true });

        const timeoutPromise = new Promise<any>((_, reject) =>
          setTimeout(() => reject(new Error("Timeout de red en Supabase")), 1800)
        );

        const { data, error } = await Promise.race([fetchPromise, timeoutPromise]);

        if (error) throw error;
        if (isMounted) setProductos(data || []);
      } catch (err: any) {
        console.error("Aviso o timeout cargando productos:", err);
        if (isMounted) {
          try {
            const { data } = await supabase.from("productos").select("*").limit(12);
            if (data && data.length > 0) {
              setProductos(data);
            } else {
              setErrorMsg("No se pudieron cargar los productos desde Supabase.");
            }
          } catch (e) {
            setErrorMsg("Error de conexión con la base de datos.");
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchProductos();
    return () => {
      isMounted = false;
    };
  }, []);

  const productosFiltrados = busqueda.trim()
    ? productos.filter((p) => coincideBusqueda(p, busqueda))
    : productos;

  return (
    <main className="bg-gray-100 py-16 min-h-[600px]">
      <section className="max-w-7xl mx-auto px-6">
        {busqueda.trim() ? (
          <div className="mb-10 text-center">
            <div className="inline-flex items-center gap-3 bg-blue-50 border border-blue-200 px-6 py-3 rounded-full text-blue-900 shadow-sm">
              <Search size={20} className="text-blue-700" />
              <span className="font-medium text-base">
                Resultados para: <strong className="font-extrabold text-blue-800">&quot;{busqueda}&quot;</strong> ({productosFiltrados.length})
              </span>
              <button
                onClick={limpiarBusqueda}
                className="p-1 hover:bg-blue-200 rounded-full transition text-blue-700"
                title="Limpiar búsqueda"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center mb-12">
            <h2 className="text-5xl font-extrabold text-gray-900 mb-4">
              Productos Destacados
            </h2>
            <p className="text-gray-600 text-lg">
              Descubre nuestros productos más populares seleccionados especialmente para ti.
            </p>
          </div>
        )}

        {/* Estado de Carga (Loading Skeleton) */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 animate-pulse space-y-4">
                <div className="w-full h-56 bg-gray-200 rounded-2xl" />
                <div className="h-6 bg-gray-200 rounded-lg w-3/4" />
                <div className="h-4 bg-gray-200 rounded-lg w-1/2" />
                <div className="h-10 bg-gray-200 rounded-xl w-full pt-4" />
              </div>
            ))}
          </div>
        )}

        {/* Estado de Error Elegante */}
        {!loading && errorMsg && (
          <div className="bg-white rounded-3xl p-12 text-center shadow-lg border border-red-100 max-w-xl mx-auto my-12">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle size={36} />
            </div>
            <h3 className="text-2xl font-extrabold text-gray-900 mb-2">
              Error al conectar con el servidor
            </h3>
            <p className="text-gray-600 text-sm">
              {errorMsg}
            </p>
          </div>
        )}

        {/* Estado Vacío Exacto */}
        {!loading && !errorMsg && productos.length === 0 && (
          <div className="bg-white rounded-3xl p-16 text-center shadow-lg border border-gray-100 max-w-xl mx-auto my-12">
            <div className="w-20 h-20 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-6">
              <SearchX size={40} />
            </div>
            <h3 className="text-3xl font-extrabold text-gray-900">
              No hay productos disponibles.
            </h3>
          </div>
        )}

        {/* Sin Coincidencias de Búsqueda */}
        {!loading && !errorMsg && productos.length > 0 && productosFiltrados.length === 0 && (
          <div className="bg-white rounded-3xl p-12 sm:p-16 text-center shadow-lg border border-gray-100 max-w-xl mx-auto my-12 space-y-5">
            <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <Search size={40} />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-gray-900">
                No encontramos productos con ese nombre.
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Intenta con otros términos o borra los filtros de búsqueda para ver todo el catálogo.
              </p>
            </div>
            <div className="pt-2">
              <button
                onClick={limpiarBusqueda}
                className="bg-blue-700 hover:bg-blue-800 text-white font-bold px-7 py-3.5 rounded-2xl transition shadow-lg shadow-blue-700/20 text-sm"
              >
                Ver todo el catálogo
              </button>
            </div>
          </div>
        )}

        {/* Grilla de Productos de Supabase (Limitado a 6 productos) */}
        {!loading && !errorMsg && productosFiltrados.length > 0 && (
          <div className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {productosFiltrados.slice(0, 6).map((producto) => (
                <ProductCard
                  key={producto.id}
                  id={producto.id}
                  nombre={producto.nombre}
                  precio={producto.precio}
                  rating={producto.rating}
                  reviews={producto.reviews}
                  envio={producto.envio}
                  stock={producto.stock}
                  imagen={producto.imagen}
                />
              ))}
            </div>

            <div className="text-center pt-4">
              <Link
                href="/catalogo"
                className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-black px-9 py-4 rounded-2xl transition shadow-lg shadow-blue-700/20 text-base"
              >
                <span>Explorar todo el catálogo</span>
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
