"use client";

import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import { Bell, Search, Database, Shield, LogOut } from "lucide-react";

export default function AdminHeader() {
  const { user, cliente, signOut } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut();
    router.push("/login");
  };

  const nombreAdmin = cliente?.nombre_completo || user?.email?.split("@")[0] || "Administrador";

  return (
    <header className="bg-white border-b border-slate-200 px-6 sm:px-8 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
      {/* Buscador de Administración */}
      <div className="relative w-96 hidden md:block">
        <input
          type="text"
          placeholder="Buscar en el panel (productos, órdenes, clientes)..."
          className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition"
        />
        <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
      </div>

      {/* Acciones e Indicadores */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Status de Conexión Supabase */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-semibold border border-emerald-200">
          <Database size={14} className="text-emerald-600 animate-pulse" />
          <span>Supabase Real-Time</span>
        </div>

        {/* Notificaciones */}
        <button className="relative p-2.5 text-slate-600 hover:bg-slate-100 rounded-xl transition">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-600 rounded-full ring-2 ring-white" />
        </button>

        {/* Perfil Admin y Cierre de Sesión */}
        <div className="flex items-center gap-3 border-l border-slate-200 pl-4 sm:pl-6">
          <div className="w-10 h-10 bg-slate-900 text-white font-black text-sm rounded-xl flex items-center justify-center shadow">
            {nombreAdmin.charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:block">
            <h4 className="text-sm font-extrabold text-slate-900 leading-tight">
              {nombreAdmin}
            </h4>
            <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Shield size={12} className="text-blue-600" /> Admin Principal
            </p>
          </div>

          <button
            onClick={handleLogout}
            title="Cerrar Sesión"
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
