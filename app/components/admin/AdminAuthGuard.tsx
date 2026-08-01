"use client";

import { useAuth } from "@/app/context/AuthContext";
import Link from "next/link";
import { ShieldAlert, ArrowLeft, Lock } from "lucide-react";

export default function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();

  // 1. Mientras verifica el estado de autenticación de Supabase
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-300">Verificando permisos de administración...</p>
      </div>
    );
  }

  // 2. Si el usuario NO está autenticado o su rol NO es 'admin' -> ACCESO DENEGADO (403)
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 sm:p-14 max-w-lg w-full text-center shadow-2xl space-y-6 animate-fade-in">
          <div className="w-20 h-20 bg-red-500/10 border border-red-500/20 text-red-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <Lock size={40} />
          </div>

          <div className="space-y-2">
            <span className="bg-red-500/20 border border-red-500/30 text-red-400 font-extrabold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full">
              Error 403 - Acceso Denegado
            </span>
            <h1 className="text-3xl font-black text-white pt-2">
              No tienes permisos de administrador
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Esta área está reservada exclusivamente para cuentas con rol de administrador. Si eres cliente, puedes navegar normalmente por la tienda.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-2xl transition text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
            >
              <ArrowLeft size={16} /> Volver al Inicio
            </Link>
            <Link
              href="/login"
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-3.5 px-6 rounded-2xl transition border border-slate-700 text-sm flex items-center justify-center gap-2"
            >
              Iniciar Sesión
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Acceso Autorizado como Administrador
  return <>{children}</>;
}
