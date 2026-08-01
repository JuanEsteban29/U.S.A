"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingCart,
  User,
  Search,
  X,
  LogOut,
  Package,
  UserCheck,
  ChevronDown,
  HelpCircle,
  Menu,
  Home,
  Grid,
  Info,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useSearch } from "../context/SearchContext";
import { useFavorites } from "../context/FavoritesContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "@/lib/supabase";
import { Product } from "@/app/types/product";
import { coincideBusqueda } from "@/lib/normalizeText";

export default function Navbar() {
  const router = useRouter();
  const { totalItems, openCart } = useCart();
  const { busqueda, setBusqueda, limpiarBusqueda } = useSearch();
  const { favoritos } = useFavorites();
  const { user, cliente, isAdmin, signOut } = useAuth();

  const totalFavorites = favoritos.length;
  const [isFocused, setIsFocused] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [resultadosDropdown, setResultadosDropdown] = useState<Product[]>([]);

  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const query = busqueda.trim();

  useEffect(() => {
    if (!query) {
      setResultadosDropdown([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const { data } = await supabase.from("productos").select("*").limit(50);
        if (data) {
          const filtrados = data.filter((p) => coincideBusqueda(p, query)).slice(0, 5);
          setResultadosDropdown(filtrados);
        }
      } catch (e) {
        console.error("Error buscando en Supabase", e);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Cerrar dropdowns al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleUserIconClick = () => {
    if (!user) {
      router.push("/login");
    } else {
      setIsUserMenuOpen((prev) => !prev);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
    router.push("/");
  };

  const nombreUsuario = cliente?.nombre_completo?.split(" ")[0] || user?.email?.split("@")[0] || "Mi Cuenta";

  return (
    <header className="w-full sticky top-0 z-50 shadow-md">
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="bg-blue-950 text-white text-[11px] sm:text-xs font-semibold py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <span className="truncate">🚢 Envíos Internacionales Gratis a todo el país</span>
          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/preguntas-frecuentes"
              className="text-blue-200 hover:text-yellow-400 font-bold flex items-center gap-1 transition text-[11px] sm:text-xs"
            >
              <HelpCircle size={13} className="text-yellow-400" />
              <span className="hidden sm:inline">Preguntas Frecuentes</span>
              <span className="sm:hidden">FAQ</span>
            </Link>
            {isAdmin && (
              <>
                <span className="text-blue-800">|</span>
                <Link href="/admin" className="text-yellow-400 hover:underline font-bold text-[11px] sm:text-xs">
                  Admin
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER BAR */}
      <div className="bg-blue-900 text-white py-3 sm:py-4 px-4 sm:px-6 relative z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 sm:gap-6">
          
          {/* BOTÓN HAMBURGUESA MÓVIL */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-white hover:bg-blue-800 transition min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-label="Abrir menú de navegación"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* LOGO CORPORATIVO */}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-lg sm:text-xl shadow-lg shadow-blue-500/30">
              L
            </div>
            <div>
              <h1 className="font-extrabold text-lg sm:text-xl tracking-wide leading-none text-white">
                LUXORA
              </h1>
              <p className="text-[9px] sm:text-[10px] text-yellow-400 font-semibold uppercase tracking-widest mt-0.5">
                Global Import
              </p>
            </div>
          </Link>

          {/* BUSCADOR DESKTOP */}
          <div ref={searchRef} className="relative flex-1 max-w-xl hidden md:block">
            <div className="relative">
              <input
                type="text"
                placeholder="Buscar productos, categorías o marcas..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onFocus={() => setIsFocused(true)}
                className="w-full bg-white text-gray-900 placeholder-gray-400 pl-11 pr-10 py-2.5 rounded-full text-sm font-medium outline-none focus:ring-2 focus:ring-yellow-400 shadow-inner transition"
              />
              <Search className="absolute left-4 top-3 text-gray-400" size={18} />

              {busqueda && (
                <button
                  onClick={limpiarBusqueda}
                  className="absolute right-3 top-2.5 p-1 text-gray-400 hover:text-gray-700 rounded-full transition"
                  aria-label="Limpiar búsqueda"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Dropdown Predictivo Desktop */}
            {isFocused && query && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 text-gray-800">
                {resultadosDropdown.length > 0 ? (
                  <div className="divide-y divide-gray-100">
                    {resultadosDropdown.map((prod) => (
                      <Link
                        key={prod.id}
                        href={`/producto/${prod.id}`}
                        onClick={() => setIsFocused(false)}
                        className="flex items-center gap-4 p-3 hover:bg-blue-50 transition"
                      >
                        <div className="relative w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                          <Image src={prod.imagen} alt={prod.nombre} fill className="object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-sm text-gray-900 truncate">{prod.nombre}</h4>
                          <p className="text-xs text-blue-700 font-extrabold">${prod.precio.toLocaleString("en-US")}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-xs text-gray-500">
                    No encontramos productos para &quot;<strong className="text-gray-800">{busqueda}</strong>&quot;
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ACCIONES Y BOTONES DE ICONOS (TÁCTILES MIN 44X44) */}
          <div className="flex items-center gap-1.5 sm:gap-4">
            
            {/* FAVORITOS BADGE */}
            <Link
              href="/favoritos"
              className="relative hover:text-yellow-400 transition p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center"
              title="Mis Favoritos"
              aria-label="Ver favoritos"
            >
              <Heart size={22} />
              {totalFavorites > 0 && (
                <span className="absolute top-1 right-1 bg-red-600 text-white font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {totalFavorites}
                </span>
              )}
            </Link>

            {/* CARRITO DRAWER TRIGGER */}
            <button
              onClick={openCart}
              className="relative hover:text-yellow-400 transition p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center"
              title="Abrir Carrito"
              aria-label="Abrir carrito de compras"
            >
              <ShoppingCart size={22} />
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 bg-red-600 text-white font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </button>

            {/* USUARIO / MENÚ DE CUENTA */}
            <div ref={userMenuRef} className="relative">
              <button
                onClick={handleUserIconClick}
                className="flex items-center gap-1.5 hover:text-yellow-400 transition bg-blue-950/50 px-3 py-2 rounded-full border border-blue-800/80 min-h-[44px]"
                title="Mi Cuenta"
                aria-label="Menú de usuario"
              >
                <User size={19} className={user ? "text-yellow-400" : "text-white"} />
                <span className="text-xs font-bold hidden sm:inline-block max-w-[90px] truncate">
                  {user ? nombreUsuario : "Iniciar Sesión"}
                </span>
                {user && <ChevronDown size={14} className="text-gray-300 hidden sm:inline-block" />}
              </button>

              {/* Menú Desplegable de Usuario */}
              {user && isUserMenuOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 text-gray-800 z-50 text-sm animate-fade-in">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="text-xs text-gray-400 font-semibold">Sesión Activa</p>
                    <p className="font-bold text-gray-900 truncate">{cliente?.nombre_completo || user.email}</p>
                  </div>

                  <Link
                    href="/perfil"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50 text-gray-700 font-medium transition"
                  >
                    <UserCheck size={18} className="text-blue-700" />
                    <span>Mi perfil</span>
                  </Link>

                  <Link
                    href="/mis-pedidos"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-blue-50 text-gray-700 font-medium transition"
                  >
                    <Package size={18} className="text-blue-700" />
                    <span>Mis pedidos</span>
                  </Link>

                  <div className="border-t border-gray-100 my-1 pt-1">
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-red-600 font-bold transition"
                    >
                      <LogOut size={18} />
                      <span>Cerrar sesión</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* BUSCADOR MÓVIL (VISIBLE SOLO EN PANTALLAS PEQUEÑAS) */}
        <div className="mt-3 md:hidden">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar productos o categorías..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full bg-white text-gray-900 placeholder-gray-400 pl-10 pr-9 py-2 rounded-full text-xs font-medium outline-none focus:ring-2 focus:ring-yellow-400 shadow-inner"
            />
            <Search className="absolute left-3.5 top-2.5 text-gray-400" size={16} />
            {busqueda && (
              <button
                onClick={limpiarBusqueda}
                className="absolute right-3 top-2 p-0.5 text-gray-400 hover:text-gray-700 rounded-full"
                aria-label="Limpiar búsqueda móvil"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

      </div>

      {/* 3. DESKTOP NAVIGATION BAR */}
      <nav className="bg-blue-800 shadow hidden lg:block">
        <div className="max-w-7xl mx-auto flex items-center gap-8 px-6 py-3.5 text-white text-sm font-semibold">
          <Link href="/" className="hover:text-yellow-400 transition">Inicio</Link>
          <Link href="/catalogo" className="hover:text-yellow-400 transition">Catálogo</Link>
          <Link href="/nosotros" className="hover:text-yellow-400 transition">Nosotros</Link>
          <Link href="/preguntas-frecuentes" className="hover:text-yellow-400 transition">Preguntas Frecuentes</Link>
          <Link href="/contacto" className="hover:text-yellow-400 transition">Contacto</Link>
        </div>
      </nav>

      {/* 4. MOBILE HAMBURGER DRAWER MENU */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex flex-col justify-between animate-fade-in">
          
          <div className="bg-blue-900 text-white w-4/5 max-w-sm h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto space-y-6">
            
            {/* Header del Drawer */}
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-blue-800 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-black text-white text-lg">
                    L
                  </div>
                  <span className="font-extrabold text-base tracking-wide text-white">LUXORA</span>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 text-slate-300 hover:text-white rounded-xl min-w-[44px] min-h-[44px] flex items-center justify-center"
                  aria-label="Cerrar menú móvil"
                >
                  <X size={22} />
                </button>
              </div>

              {/* Enlaces de Navegación Móvil */}
              <div className="space-y-1 font-bold text-sm">
                <Link
                  href="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-blue-800 transition"
                >
                  <Home size={18} className="text-yellow-400" />
                  <span>Inicio</span>
                </Link>

                <Link
                  href="/catalogo"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-blue-800 transition"
                >
                  <Grid size={18} className="text-yellow-400" />
                  <span>Catálogo</span>
                </Link>

                <Link
                  href="/nosotros"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-blue-800 transition"
                >
                  <Info size={18} className="text-yellow-400" />
                  <span>Nosotros</span>
                </Link>

                <Link
                  href="/preguntas-frecuentes"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-blue-800 transition"
                >
                  <HelpCircle size={18} className="text-yellow-400" />
                  <span>Preguntas Frecuentes</span>
                </Link>

                <Link
                  href="/contacto"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-2xl hover:bg-blue-800 transition"
                >
                  <PhoneCall size={18} className="text-yellow-400" />
                  <span>Contacto</span>
                </Link>
              </div>
            </div>

            {/* Footer del Drawer Móvil con Usuario */}
            <div className="border-t border-blue-800 pt-4 space-y-3">
              {user ? (
                <>
                  <div className="p-3 bg-blue-950 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-yellow-400 font-bold">Sesión activa</p>
                      <p className="text-xs font-extrabold text-white truncate max-w-[180px]">
                        {cliente?.nombre_completo || user.email}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-center gap-2 p-3 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white rounded-2xl font-extrabold text-xs transition"
                  >
                    <LogOut size={16} />
                    <span>Cerrar sesión</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 p-3.5 bg-yellow-400 text-slate-950 font-black rounded-2xl text-xs transition shadow-lg"
                >
                  <User size={16} />
                  <span>Iniciar Sesión / Registrarse</span>
                </Link>
              )}
            </div>

          </div>

        </div>
      )}

    </header>
  );
}