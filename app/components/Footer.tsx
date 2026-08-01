"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "../context/CartContext";
import {
  Mail,
  Send,
  CheckCircle2,
  MapPin,
  Phone,
  Clock,
  ShieldCheck,
  Lock,
  Globe2,
  ArrowUpRight,
} from "lucide-react";

// Redes Sociales de LUXORA Global Import
const redesSociales = [
  {
    nombre: "Facebook",
    url: "https://facebook.com",
    icono: (
      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
    color: "hover:text-blue-500 hover:bg-blue-500/10",
  },
  {
    nombre: "Instagram",
    url: "https://instagram.com",
    icono: (
      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
    color: "hover:text-pink-500 hover:bg-pink-500/10",
  },
  {
    nombre: "X (Twitter)",
    url: "https://twitter.com",
    icono: (
      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
    color: "hover:text-slate-300 hover:bg-slate-700/40",
  },
  {
    nombre: "TikTok",
    url: "https://tiktok.com",
    icono: (
      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.82.56-1.36 1.47-1.41 2.46-.07 1.25.54 2.5 1.55 3.14.93.61 2.14.73 3.16.35.95-.35 1.72-1.14 2.02-2.1.25-.73.28-1.52.28-2.29V.02z" />
      </svg>
    ),
    color: "hover:text-cyan-400 hover:bg-cyan-500/10",
  },
  {
    nombre: "YouTube",
    url: "https://youtube.com",
    icono: (
      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
    color: "hover:text-red-500 hover:bg-red-500/10",
  },
  {
    nombre: "LinkedIn",
    url: "https://linkedin.com",
    icono: (
      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
      </svg>
    ),
    color: "hover:text-blue-400 hover:bg-blue-400/10",
  },
];

export default function Footer() {
  const pathname = usePathname();
  const { openCart } = useCart();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);

  // Ocultar Footer en todas las páginas de Administración (/admin/*)
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail)) {
      return;
    }

    setNewsletterSubmitting(true);
    setTimeout(() => {
      setNewsletterSubmitting(false);
      setNewsletterSuccess(true);
      setNewsletterEmail("");
    }, 800);
  };

  return (
    <footer className="bg-slate-950 text-slate-300 font-sans border-t border-slate-800 relative z-30">
      {/* ====================================
          1. SECCIÓN DE NEWSLETTER
         ==================================== */}
      <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 border-b border-blue-800/60 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-2 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 text-yellow-400 font-bold text-xs uppercase tracking-widest bg-blue-900/80 px-3.5 py-1 rounded-full border border-blue-700/80">
              <Mail size={14} /> Ofertas Exclusivas
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Suscríbete a nuestro boletín
            </h3>
            <p className="text-blue-200 text-sm max-w-xl">
              Recibe lanzamientos, códigos de descuento secretos y las mejores oportunidades de importación directa.
            </p>
          </div>

          <div className="w-full lg:w-auto min-w-[320px] sm:min-w-[420px]">
            {newsletterSuccess ? (
              <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-6 py-4 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 animate-fade-in">
                <CheckCircle2 size={20} className="text-emerald-400 shrink-0" />
                <span>¡Suscripción exitosa! Bienvenido a LUXORA Global.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <input
                    type="email"
                    placeholder="Tu correo electrónico..."
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    required
                    className="w-full bg-slate-900/90 text-white placeholder-slate-400 pl-4 pr-10 py-3.5 rounded-2xl border border-blue-700/80 text-sm outline-none focus:ring-2 focus:ring-yellow-400 transition"
                  />
                  <Mail size={18} className="absolute right-3.5 top-4 text-slate-400 pointer-events-none" />
                </div>
                <button
                  type="submit"
                  disabled={newsletterSubmitting}
                  className="bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black px-6 py-3.5 rounded-2xl transition shadow-lg shadow-yellow-500/20 active:scale-95 text-sm flex items-center justify-center gap-2 shrink-0"
                >
                  {newsletterSubmitting ? (
                    <span>Procesando...</span>
                  ) : (
                    <>
                      <Send size={16} /> Suscribirse
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* ====================================
          2. SECCIÓN PRINCIPAL DE 5 COLUMNAS
         ==================================== */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* COLUMNA 1: MARCA & DESCRIPCIÓN */}
          <div className="space-y-5 lg:col-span-1">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-500/30">
                L
              </div>
              <div>
                <h4 className="font-black text-xl tracking-wide leading-none text-white">
                  LUXORA
                </h4>
                <p className="text-[10px] text-yellow-400 font-bold uppercase tracking-widest mt-0.5">
                  Global Import
                </p>
              </div>
            </Link>

            <p className="text-slate-400 text-xs leading-relaxed">
              Plataforma líder en importación directa de productos de tecnología, hogar, moda y tendencias internacionales con garantía certificada.
            </p>

            <div className="pt-2 space-y-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-blue-400 shrink-0" />
                <span>Garantía de Satisfacción LUXORA</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock size={16} className="text-emerald-400 shrink-0" />
                <span>Compras 100% Seguras con SSL</span>
              </div>
            </div>
          </div>

          {/* COLUMNA 2: ENLACES RÁPIDOS */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
              Enlaces Rápidos
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href="/" className="hover:text-yellow-400 transition flex items-center gap-1 group">
                  <span>Inicio</span> <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition" />
                </Link>
              </li>
              <li>
                <Link href="/catalogo" className="hover:text-yellow-400 transition flex items-center gap-1 group">
                  <span>Catálogo de Productos</span> <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition" />
                </Link>
              </li>
              <li>
                <Link href="/nosotros" className="hover:text-yellow-400 transition flex items-center gap-1 group">
                  <span>Sobre Nosotros</span> <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition" />
                </Link>
              </li>
              <li>
                <Link href="/contacto" className="hover:text-yellow-400 transition flex items-center gap-1 group">
                  <span>Contacto y Soporte</span> <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition" />
                </Link>
              </li>
            </ul>
          </div>

          {/* COLUMNA 3: ATENCIÓN AL CLIENTE */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
              Atención al Cliente
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href="/perfil" className="hover:text-yellow-400 transition">
                  Mi Cuenta
                </Link>
              </li>
              <li>
                <Link href="/mis-pedidos" className="hover:text-yellow-400 transition">
                  Mis Pedidos
                </Link>
              </li>
              <li>
                <Link href="/favoritos" className="hover:text-yellow-400 transition">
                  Mis Favoritos
                </Link>
              </li>
              <li>
                <button onClick={openCart} className="hover:text-yellow-400 transition text-left">
                  Carrito de Compras
                </button>
              </li>
              <li>
                <Link href="/preguntas-frecuentes" className="hover:text-yellow-400 transition">
                  Preguntas Frecuentes
                </Link>
              </li>
            </ul>
          </div>

          {/* COLUMNA 4: INFORMACIÓN LEGAL */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
              Información Legal
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href="/politica-privacidad" className="hover:text-yellow-400 transition">
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link href="/contacto" className="hover:text-yellow-400 transition">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link href="/contacto" className="hover:text-yellow-400 transition">
                  Política de Envíos
                </Link>
              </li>
              <li>
                <Link href="/contacto" className="hover:text-yellow-400 transition">
                  Política de Devoluciones
                </Link>
              </li>
            </ul>
          </div>

          {/* COLUMNA 5: INFORMACIÓN DE CONTACTO */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
              Contacto Directo
            </h4>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-blue-400 shrink-0 mt-0.5" />
                <span>Based in the United States</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-emerald-400 shrink-0" />
                <span>+1 (555) 123-4567</span>
              </li>
              <li className="flex items-center gap-2.5 truncate">
                <Mail size={16} className="text-purple-400 shrink-0" />
                <span className="truncate">contacto@luxoraglobal.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock size={16} className="text-amber-400 shrink-0 mt-0.5" />
                <span>Monday - Friday: 9:00 AM - 6:00 PM (EST)</span>
              </li>
            </ul>
          </div>

        </div>
      </div>

      {/* ====================================
          3. BARRA INFERIOR: REDES, MÉTODOS DE PAGO Y COPYRIGHT
         ==================================== */}
      <div className="bg-slate-900/90 border-t border-slate-850 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">

          {/* REDES SOCIALES */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2 hidden sm:inline">
              Síguenos:
            </span>
            {redesSociales.map((red, idx) => (
              <a
                key={idx}
                href={red.url}
                target="_blank"
                rel="noopener noreferrer"
                title={red.nombre}
                className={`p-2.5 rounded-xl bg-slate-800 text-slate-300 transition duration-300 border border-slate-700/60 ${red.color}`}
              >
                {red.icono}
              </a>
            ))}
          </div>

          {/* MÉTODOS DE PAGO */}
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">
              Medios de Pago:
            </span>
            <div className="flex items-center gap-2 text-[10px] font-black tracking-wider text-slate-300">
              <span className="bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg text-blue-400">ACH / WIRE</span>
              <span className="bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg text-purple-400">ZELLE</span>
              <span className="bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg text-green-400">WHATSAPP</span>
              <span className="bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg text-amber-400">PHONE</span>
              <span className="bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg text-emerald-400">CASH</span>
            </div>
          </div>

        </div>

        {/* COPYRIGHT */}
        <div className="max-w-7xl mx-auto pt-6 mt-6 border-t border-slate-800/80 text-center text-xs text-slate-500 space-y-1">
          <p>© 2026 <strong>Luxora</strong>. All Rights Reserved.</p>
          <p className="text-[11px] text-slate-600 font-medium">Based in the United States.</p>
        </div>
      </div>
    </footer>
  );
}
