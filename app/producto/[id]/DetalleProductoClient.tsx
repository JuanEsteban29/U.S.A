"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  Heart,
  ShoppingCart,
  Plus,
  Minus,
  Check,
  Truck,
  ShieldCheck,
  Globe,
  Headphones,
  MessageCircle,
  ChevronRight,
  FileText,
  Package,
} from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import { useFavorites } from "@/app/context/FavoritesContext";
import ProductCard from "@/app/components/ProductCard";

type ProductType = {
  id: number;
  nombre: string;
  precio: number;
  imagen: string;
  descripcion?: string;
  categoria?: string;
  categoria_id?: number | null;
  stock?: number;
  rating?: number;
  reviews?: number;
  envio?: string;
  imagenes_galeria?: string[];
};

type DetalleProductoClientProps = {
  producto: ProductType;
  productosRelacionados: ProductType[];
};

export default function DetalleProductoClient({
  producto,
  productosRelacionados,
}: DetalleProductoClientProps) {
  // Manejo de la Galería de Imágenes (Imagen Principal + Miniaturas)
  const galeria =
    producto.imagenes_galeria && producto.imagenes_galeria.length > 0
      ? [producto.imagen, ...producto.imagenes_galeria]
      : [producto.imagen, producto.imagen, producto.imagen];

  const [imagenSeleccionada, setImagenSeleccionada] = useState(galeria[0]);
  const [cantidad, setCantidad] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<"descripcion" | "especificaciones" | "envio">("descripcion");

  const { agregarAlCarrito } = useCart();
  const { toggleFavorito, esFavorito } = useFavorites();

  const isFav = esFavorito(producto.id);
  const stockVal = producto.stock ?? 10;
  const isOutOfStock = stockVal <= 0;

  const handleAddToCart = () => {
    agregarAlCarrito(
      {
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen: producto.imagen,
      },
      cantidad
    );

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  // Enlace a WhatsApp con mensaje pre-llenado
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Hola, me interesa obtener información sobre el producto: ${producto.nombre} ($${producto.precio.toLocaleString(
      "en-US"
    )})`
  )}`;

  return (
    <div className="space-y-16 py-8">
      
      {/* BREADCRUMB */}
      <nav className="flex items-center gap-2 text-xs font-extrabold text-slate-500 uppercase tracking-widest flex-wrap">
        <Link href="/" className="hover:text-blue-600 transition">
          Inicio
        </Link>
        <ChevronRight size={14} className="text-slate-400" />
        <Link href="/catalogo" className="hover:text-blue-600 transition">
          Catálogo
        </Link>
        {producto.categoria && (
          <>
            <ChevronRight size={14} className="text-slate-400" />
            <Link
              href={`/catalogo?categoria_id=${producto.categoria_id || ""}&nombre=${encodeURIComponent(
                producto.categoria
              )}`}
              className="hover:text-blue-600 transition"
            >
              {producto.categoria}
            </Link>
          </>
        )}
        <ChevronRight size={14} className="text-slate-400" />
        <span className="text-slate-900 line-clamp-1">{producto.nombre}</span>
      </nav>

      {/* 1. SECCIÓN PRINCIPAL: 2 COLUMNAS (GALERÍA 1:1 + INFORMACIÓN Y COMPRA) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        
        {/* COLUMNA IZQUIERDA: GALERÍA DE IMÁGENES 1:1 (5 Columnas en Desktop) */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Imagen Principal Grande (Aspect Ratio 1:1, Zoom Hover) */}
          <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 shadow-xl group">
            <Image
              src={imagenSeleccionada}
              alt={producto.nombre}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
            />

            {/* Badge de Stock en la imagen */}
            <div className="absolute top-4 left-4 z-10">
              {stockVal > 5 ? (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-emerald-50/95 text-emerald-800 border border-emerald-200 backdrop-blur-md shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  🟢 Disponible
                </span>
              ) : stockVal > 0 ? (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-amber-50/95 text-amber-800 border border-amber-200 backdrop-blur-md shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  🟡 Pocas unidades ({stockVal})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-red-50/95 text-red-800 border border-red-200 backdrop-blur-md shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  🔴 Agotado
                </span>
              )}
            </div>
          </div>

          {/* Tira de Miniaturas Seccionables */}
          <div className="flex items-center gap-4 overflow-x-auto pb-2">
            {galeria.map((imgSrc, idx) => {
              const isSelected = imagenSeleccionada === imgSrc;

              return (
                <button
                  key={idx}
                  onClick={() => setImagenSeleccionada(imgSrc)}
                  className={`relative w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border-2 transition-all duration-200 shrink-0 ${
                    isSelected
                      ? "border-blue-600 shadow-md scale-105"
                      : "border-slate-200 opacity-70 hover:opacity-100"
                  }`}
                >
                  <Image src={imgSrc} alt={`Vista ${idx + 1}`} fill className="object-cover" />
                </button>
              );
            })}
          </div>
        </div>

        {/* COLUMNA DERECHA: INFORMACIÓN DEL PRODUCTO & COMPRA (6 Columnas en Desktop) */}
        <div className="lg:col-span-6 space-y-8">
          
          {/* Categoría & Calificación */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              {producto.categoria && (
                <span className="inline-block bg-blue-50 text-blue-700 border border-blue-100 font-extrabold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full">
                  {producto.categoria}
                </span>
              )}

              <div className="flex items-center gap-1 text-amber-500 font-extrabold text-sm">
                <Star size={18} className="fill-amber-400 text-amber-400" />
                <span>{Number(producto.rating || 5.0).toFixed(1)}</span>
                <span className="text-slate-400 font-normal text-xs">
                  ({producto.reviews || 12} opiniones)
                </span>
              </div>
            </div>

            {/* Nombre del Producto */}
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              {producto.nombre}
            </h1>
          </div>

          {/* Precio Resaltado en USD */}
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200/80 flex items-baseline gap-3">
            <span className="text-4xl sm:text-5xl font-black text-blue-700 tracking-tight">
              ${producto.precio.toLocaleString("en-US")}
            </span>
            <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">
              USD / Envío Incluido
            </span>
          </div>

          {/* Descripción Corta */}
          {producto.descripcion && (
            <p className="text-slate-600 text-base leading-relaxed">
              {producto.descripcion}
            </p>
          )}

          {/* BENEFICIOS CON ÍCONOS */}
          <div className="grid grid-cols-2 gap-4 py-2 border-y border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center shrink-0 border border-blue-100">
                <Truck size={20} />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900">Envío rápido</p>
                <p className="text-[11px] text-slate-500">Despacho expedito</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-700 rounded-xl flex items-center justify-center shrink-0 border border-emerald-100">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900">Compra segura</p>
                <p className="text-[11px] text-slate-500">Procesos 100% protegidos</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center shrink-0 border border-amber-100">
                <Globe size={20} />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900">Producto importado</p>
                <p className="text-[11px] text-slate-500">100% Calidad EE.UU.</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-50 text-purple-700 rounded-xl flex items-center justify-center shrink-0 border border-purple-100">
                <Headphones size={20} />
              </div>
              <div>
                <p className="font-extrabold text-xs text-slate-900">Soporte personalizado</p>
                <p className="text-[11px] text-slate-500">Atención dedicada</p>
              </div>
            </div>
          </div>

          {/* CONTROLES DE COMPRA (CANTIDAD & BOTONES) */}
          <div className="space-y-5 pt-2">
            
            {/* Selector de Cantidad */}
            <div className="flex items-center gap-4">
              <span className="text-xs font-black text-slate-500 uppercase tracking-widest">
                Cantidad:
              </span>
              <div className="inline-flex items-center border border-slate-200 rounded-2xl bg-slate-50 p-1">
                <button
                  onClick={() => setCantidad((prev) => Math.max(1, prev - 1))}
                  className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white text-slate-700 transition shadow-sm"
                  aria-label="Disminuir cantidad"
                >
                  <Minus size={16} />
                </button>
                <span className="w-12 text-center font-black text-lg text-slate-900">
                  {cantidad}
                </span>
                <button
                  onClick={() => setCantidad((prev) => prev + 1)}
                  className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white text-slate-700 transition shadow-sm"
                  aria-label="Aumentar cantidad"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Fila de Botones: Agregar al Carrito & Favoritos */}
            <div className="flex items-center gap-4">
              <button
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className={`flex-1 flex items-center justify-center gap-3 py-4.5 px-8 rounded-2xl font-black text-base transition-all duration-200 shadow-xl ${
                  added
                    ? "bg-emerald-600 text-white shadow-emerald-600/30"
                    : isOutOfStock
                    ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                    : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/30 active:scale-[0.98]"
                }`}
              >
                {added ? (
                  <>
                    <Check size={22} />
                    ¡Agregado al Carrito!
                  </>
                ) : (
                  <>
                    <ShoppingCart size={22} />
                    {isOutOfStock ? "Sin Stock" : "Agregar al Carrito"}
                  </>
                )}
              </button>

              {/* Botón de Favorito Toggle */}
              <button
                onClick={() => toggleFavorito(producto.id)}
                className={`p-4.5 rounded-2xl border transition-all duration-200 ${
                  isFav
                    ? "bg-red-50 text-red-600 border-red-200 shadow-md scale-105"
                    : "bg-white text-slate-600 border-slate-200 hover:border-red-500 hover:text-red-500 shadow-sm"
                }`}
                title={isFav ? "Quitar de Favoritos" : "Agregar a Favoritos"}
              >
                <Heart size={22} className={isFav ? "fill-current" : ""} />
              </button>
            </div>

            {/* Botón de WhatsApp */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-4 px-6 rounded-2xl transition shadow-lg shadow-emerald-600/20 text-sm"
            >
              <MessageCircle size={20} />
              <span>Contactar por WhatsApp</span>
            </a>

          </div>

        </div>

      </div>

      {/* 2. PESTAÑAS DE INFORMACIÓN (DESCRIPCIÓN, ESPECIFICACIONES, ENVÍO) */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-md border border-slate-200 space-y-8">
        
        {/* Cabecera de Pestañas */}
        <div className="flex items-center gap-4 border-b border-slate-100 overflow-x-auto pb-4">
          <button
            onClick={() => setActiveTab("descripcion")}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-sm transition-all shrink-0 ${
              activeTab === "descripcion"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FileText size={18} />
            <span>Descripción</span>
          </button>

          <button
            onClick={() => setActiveTab("especificaciones")}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-sm transition-all shrink-0 ${
              activeTab === "especificaciones"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Package size={18} />
            <span>Especificaciones</span>
          </button>

          <button
            onClick={() => setActiveTab("envio")}
            className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-extrabold text-sm transition-all shrink-0 ${
              activeTab === "envio"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Truck size={18} />
            <span>Información de Envío</span>
          </button>
        </div>

        {/* Contenido de Pestaña: Descripción */}
        {activeTab === "descripcion" && (
          <div className="space-y-4 text-slate-600 leading-relaxed text-base">
            <h3 className="text-xl font-extrabold text-slate-900">
              Detalles del Producto
            </h3>
            <p>
              {producto.descripcion ||
                "Producto de alta gama importado directamente desde Estados Unidos. Diseñado con estándares internacionales para ofrecer durabilidad, eficiencia y máximo rendimiento."}
            </p>
          </div>
        )}

        {/* Contenido de Pestaña: Especificaciones */}
        {activeTab === "especificaciones" && (
          <div className="space-y-4">
            <h3 className="text-xl font-extrabold text-slate-900">
              Ficha Técnica
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex justify-between">
                <span className="font-bold text-slate-500">Categoría:</span>
                <span className="font-extrabold text-slate-900">{producto.categoria || "General"}</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex justify-between">
                <span className="font-bold text-slate-500">Origen:</span>
                <span className="font-extrabold text-slate-900">Estados Unidos (EE.UU.)</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex justify-between">
                <span className="font-bold text-slate-500">Garantía:</span>
                <span className="font-extrabold text-slate-900">Garantía Oficial LUXORA</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex justify-between">
                <span className="font-bold text-slate-500">Estado:</span>
                <span className="font-extrabold text-slate-900">100% Nuevo & Original</span>
              </div>
            </div>
          </div>
        )}

        {/* Contenido de Pestaña: Información de Envío */}
        {activeTab === "envio" && (
          <div className="space-y-4 text-slate-600 text-base leading-relaxed">
            <h3 className="text-xl font-extrabold text-slate-900">
              Políticas de Despacho & Entrega
            </h3>
            <p>
              Despachamos directamente a través de nuestros socios logísticos certificados. Los tiempos estimados de entrega varían entre 3 a 5 días hábiles.
            </p>
            <ul className="list-disc pl-5 space-y-1 text-sm font-medium text-slate-700">
              <li>Seguimiento de orden en tiempo real.</li>
              <li>Empaque reforzado de alta seguridad.</li>
              <li>Soporte y coordinación directa de pago y recepción.</li>
            </ul>
          </div>
        )}

      </div>

      {/* 3. PRODUCTOS RELACIONADOS (4 A 6 PRODUCTOS SIMILARES) */}
      {productosRelacionados.length > 0 && (
        <div className="space-y-8 pt-8">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-black text-blue-600 uppercase tracking-widest">
                Recomendaciones para ti
              </span>
              <h2 className="text-3xl font-black text-slate-900">
                Productos Relacionados
              </h2>
            </div>

            <Link
              href="/catalogo"
              className="text-xs font-extrabold text-blue-600 hover:text-blue-800 transition uppercase tracking-widest hidden sm:block"
            >
              Ver todo el catálogo &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {productosRelacionados.slice(0, 4).map((rel) => (
              <ProductCard
                key={rel.id}
                id={rel.id}
                nombre={rel.nombre}
                precio={rel.precio}
                rating={rel.rating}
                reviews={rel.reviews}
                envio={rel.envio}
                stock={rel.stock}
                imagen={rel.imagen}
              />
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
