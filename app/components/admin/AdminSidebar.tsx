"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  BarChart3,
  Settings,
  Store,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";

type NavItem = {
  label: string;
  href: string;
  icon: any;
};

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Productos", href: "/admin/productos", icon: Package },
  { label: "Categorías", href: "/admin/categorias", icon: Tags },
  { label: "Pedidos", href: "/admin/pedidos", icon: ShoppingBag },
  { label: "Clientes", href: "/admin/clientes", icon: Users },
  { label: "Reportes", href: "/admin/reportes", icon: BarChart3 },
  { label: "Configuración", href: "/admin/configuracion", icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => setIsOpen((prev) => !prev);
  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      {/* Botón Flotante Hamburguesa para Mobile */}
      <button
        onClick={toggleSidebar}
        aria-label="Abrir Menú Admin"
        className="lg:hidden fixed bottom-6 left-6 z-50 bg-blue-600 text-white p-3.5 rounded-full shadow-2xl hover:bg-blue-700 transition active:scale-95"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Backdrop Oscuro para Mobile */}
      {isOpen && (
        <div
          onClick={closeSidebar}
          className="lg:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 transition-opacity"
        />
      )}

      {/* Sidebar Principal */}
      <aside
        className={`fixed lg:static top-0 left-0 bottom-0 z-40 w-64 bg-slate-900 text-slate-300 flex flex-col justify-between shrink-0 shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <Link href="/admin" onClick={closeSidebar} className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/30">
                L
              </div>
              <div>
                <h1 className="font-extrabold text-lg text-white tracking-wide leading-none">
                  LUXORA
                </h1>
                <p className="text-[10px] text-yellow-400 font-semibold uppercase tracking-widest mt-1">
                  Admin Panel
                </p>
              </div>
            </Link>

            <button onClick={closeSidebar} className="lg:hidden text-slate-400 hover:text-white">
              <X size={20} />
            </button>
          </div>

          {/* Navigation Section */}
          <div className="p-4 space-y-1.5 overflow-y-auto max-h-[calc(100vh-160px)]">
            <p className="px-4 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3">
              Menú Principal
            </p>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeSidebar}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200 ${
                    isActive
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-bold"
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={20} className={isActive ? "text-white" : "text-slate-400"} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight size={16} className="text-white/70" />}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Footer / Store Return */}
        <div className="p-4 border-t border-slate-800 space-y-2 bg-slate-900">
          <Link
            href="/"
            onClick={closeSidebar}
            className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <Store size={20} className="text-yellow-400" />
            <span>Ir a la Tienda</span>
          </Link>

          <div className="pt-2 flex items-center justify-between px-4 text-xs text-slate-500 border-t border-slate-800/60">
            <span>v1.0 (Supabase Ready)</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Sistema Activo" />
          </div>
        </div>
      </aside>
    </>
  );
}
