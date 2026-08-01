"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Star,
  Heart,
  Truck,
  ShoppingCart,
  Eye,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useFavorites } from "../context/FavoritesContext";

type ProductProps = {
  id: number;
  nombre: string;
  precio: number;
  precioAnterior?: number | null;
  precio_anterior?: number | null;
  descuento?: number;
  rating?: number;
  reviews?: number;
  envio?: string;
  stock?: number;
  imagen: string;
};

export default function ProductCard({
  id,
  nombre,
  precio,
  rating = 5.0,
  reviews = 0,
  envio = "Gratis",
  stock = 10,
  imagen,
}: ProductProps) {
  const { agregarAlCarrito } = useCart();
  const { toggleFavorito, esFavorito } = useFavorites();

  const isFav = esFavorito(id);
  const stockVal = stock ?? 10;
  const isOutOfStock = stockVal <= 0;

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl hover:shadow-slate-200/80 hover:-translate-y-1.5 border border-slate-100 transition-all duration-300 ease-out group flex flex-col justify-between h-full">
      {/* Contenedor de Imagen con Zoom suave de 300 ms */}
      <div className="relative h-64 sm:h-60 w-full overflow-hidden bg-slate-100 rounded-t-3xl">
        <Image
          src={imagen}
          alt={nombre}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className="object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
        />

        {/* Badge de Stock flotante arriba a la izquierda */}
        <div className="absolute top-4 left-4 z-10">
          {stockVal > 5 ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold bg-emerald-50/95 text-emerald-800 border border-emerald-200/80 backdrop-blur-sm shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Disponible
            </span>
          ) : stockVal > 0 ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold bg-amber-50/95 text-amber-800 border border-amber-200/80 backdrop-blur-sm shadow-sm">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Pocas unidades ({stockVal})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold bg-red-50/95 text-red-800 border border-red-200/80 backdrop-blur-sm shadow-sm">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              Sin stock
            </span>
          )}
        </div>

        {/* Botón de Favoritos flotante arriba a la derecha (min 44x44px touch target) */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleFavorito(id);
          }}
          className={`absolute top-3.5 right-3.5 z-10 w-11 h-11 rounded-full shadow-md backdrop-blur-md transition-all duration-300 active:scale-90 flex items-center justify-center ${
            isFav
              ? "bg-red-600 text-white shadow-red-500/30 scale-105"
              : "bg-white/85 text-slate-600 hover:bg-red-500 hover:text-white border border-white/50"
          }`}
          title={isFav ? "Quitar de Favoritos" : "Agregar a Favoritos"}
          aria-label="Agregar a favoritos"
        >
          <Heart size={20} className={isFav ? "fill-current" : ""} />
        </button>
      </div>

      {/* Cuerpo de la Tarjeta */}
      <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between space-y-4">
        <div className="space-y-3">
          {/* Valoración y Envíos */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 text-amber-500 font-extrabold text-xs">
              <Star size={15} className="fill-amber-400 text-amber-400" />
              <span>{Number(rating).toFixed(1)}</span>
              {reviews > 0 && <span className="text-slate-400 font-normal">({reviews})</span>}
            </div>

            <div className="flex items-center gap-1 text-emerald-600 text-xs font-extrabold bg-emerald-50 px-2.5 py-1 rounded-lg">
              <Truck size={14} />
              <span>{envio}</span>
            </div>
          </div>

          {/* Nombre del Producto */}
          <h2 className="font-extrabold text-slate-900 text-base sm:text-lg leading-snug line-clamp-2 min-h-[48px] group-hover:text-blue-600 transition-colors duration-200">
            {nombre}
          </h2>
        </div>

        <div>
          {/* Precio Resaltado */}
          <div className="pt-1">
            <span className="text-2xl sm:text-3xl font-black text-blue-700 tracking-tight block">
              ${precio.toLocaleString("en-US")}
            </span>
          </div>

          {/* Botones de Acción Táctiles (Min 44px de alto) */}
          <div className="mt-4 space-y-2.5 pt-4 border-t border-slate-100">
            <Link href={`/producto/${id}`} className="block">
              <button className="w-full min-h-[44px] flex justify-center items-center gap-2 border-2 border-slate-200 hover:border-blue-600 text-slate-700 hover:text-blue-600 hover:bg-blue-50/50 py-2.5 rounded-xl font-extrabold text-sm transition-all duration-200">
                <Eye size={18} />
                <span>Ver Detalle</span>
              </button>
            </Link>

            <button
              disabled={isOutOfStock}
              onClick={() =>
                agregarAlCarrito({
                  id,
                  nombre,
                  precio,
                  imagen,
                })
              }
              className={`w-full min-h-[44px] flex justify-center items-center gap-2 py-3 rounded-xl font-extrabold text-sm transition-all duration-200 shadow-md ${
                isOutOfStock
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                  : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20 hover:shadow-lg hover:shadow-blue-600/30 active:scale-[0.98]"
              }`}
            >
              <ShoppingCart size={18} />
              <span>{isOutOfStock ? "Sin Stock" : "Agregar al Carrito"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 animate-pulse flex flex-col justify-between h-[480px]">
      <div className="h-64 bg-slate-200 w-full" />
      <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="flex justify-between">
            <div className="h-4 bg-slate-200 rounded w-1/4" />
            <div className="h-4 bg-slate-200 rounded w-1/4" />
          </div>
          <div className="h-6 bg-slate-200 rounded w-3/4" />
          <div className="h-4 bg-slate-200 rounded w-1/2" />
        </div>
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <div className="h-11 bg-slate-200 rounded-xl w-full" />
          <div className="h-11 bg-slate-200 rounded-xl w-full" />
        </div>
      </div>
    </div>
  );
}