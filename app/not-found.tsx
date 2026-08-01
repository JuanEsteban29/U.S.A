import Link from "next/link";
import Navbar from "@/app/components/Navbar";
import { SearchX, ArrowLeft, Home } from "lucide-react";

export default function NotFound() {
  return (
    <>
      <Navbar />

      <main className="min-h-[70vh] bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-10 sm:p-14 max-w-lg w-full text-center shadow-xl border border-slate-100 space-y-6 animate-fade-in">
          <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <SearchX size={40} />
          </div>

          <div className="space-y-2">
            <span className="bg-blue-100 text-blue-800 font-extrabold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full">
              404 - No Encontrado
            </span>
            <h1 className="text-3xl font-black text-slate-900 pt-2">
              Producto o Página No Encontrada
            </h1>
            <p className="text-slate-500 text-sm leading-relaxed">
              El producto o la sección que buscas no existe o ha sido movida. Puedes explorar nuestro catálogo completo de productos disponibles.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/catalogo"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-2xl transition text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
            >
              <ArrowLeft size={16} /> Ver Catálogo
            </Link>
            <Link
              href="/"
              className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3.5 px-6 rounded-2xl transition border border-slate-200 text-sm flex items-center justify-center gap-2"
            >
              <Home size={16} /> Inicio
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
