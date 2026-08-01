"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { Category } from "@/app/types/category";
import { Loader2 } from "lucide-react";

export default function Categories() {
  const router = useRouter();
  const [categorias, setCategorias] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchCategorias() {
      try {
        setLoading(true);
        const fetchPromise = supabase
          .from("categorias")
          .select("*")
          .order("id", { ascending: true });

        const timeoutPromise = new Promise<any>((_, reject) =>
          setTimeout(() => reject(new Error("Timeout en categorías")), 1800)
        );

        const { data, error } = await Promise.race([fetchPromise, timeoutPromise]);

        if (error) throw error;
        if (isMounted) setCategorias(data || []);
      } catch (err) {
        console.error("Aviso cargando categorías:", err);
        if (isMounted) {
          try {
            const { data } = await supabase.from("categorias").select("*");
            if (data) setCategorias(data);
          } catch (e) {
            // Ignorar
          }
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchCategorias();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="bg-white py-24 px-6 border-b border-slate-100">
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* Encabezado */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="text-xs font-black text-blue-700 uppercase tracking-widest bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100">
            Encuentra lo que necesitas
          </span>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
            Explora por Categorías
          </h2>
          <p className="text-slate-600 text-base sm:text-lg">
            Productos organizados cuidadosamente para facilitar la navegación en tu compra.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-16">
            <Loader2 className="animate-spin text-blue-600" size={40} />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {categorias.map((category) => (
              <div
                key={category.id}
                onClick={() =>
                  router.push(
                    `/catalogo?categoria_id=${category.id}&nombre=${encodeURIComponent(category.nombre)}`
                  )
                }
                className="relative h-64 sm:h-72 rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl border border-slate-100 cursor-pointer group transition-all duration-300 hover:-translate-y-1.5"
              >
                {/* Imagen de fondo de la categoría con zoom hover */}
                <Image
                  src={category.imagen || "/images/laptop.png"}
                  alt={category.nombre}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />

                {/* Overlay degradado para legibilidad del texto */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />

                {/* Contenido en la tarjeta */}
                <div className="absolute bottom-6 left-6 right-6 space-y-2">
                  <h3 className="text-2xl font-black text-white group-hover:text-yellow-400 transition-colors">
                    {category.nombre}
                  </h3>
                  <p className="text-xs text-slate-300 font-medium">
                    Explorar colección en catálogo &rarr;
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}