import Image from "next/image";
import Link from "next/link";
import {
  Package,
  Users,
  Truck,
  Star,
  ArrowRight,
  PhoneCall,
  Globe,
} from "lucide-react";

export default function Hero() {
  return (
    <section className="relative text-white min-h-[85vh] flex flex-col justify-center overflow-hidden py-24">
      {/* Imagen de Fondo del Warehouse */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/hero-warehouse.jpg"
          alt="LUXORA Global Import Warehouse"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Overlay Oscuro Solicitado */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(rgba(8,20,60,.70), rgba(8,20,60,.55))",
          }}
        />
      </div>

      {/* Contenido Centrado Verticalmente */}
      <div className="max-w-7xl mx-auto px-6 relative z-10 w-full my-auto space-y-16">
        
        {/* Bloque Principal del Hero */}
        <div className="max-w-3xl mx-auto text-center space-y-8 animate-fade-in">
          
          {/* Badge distintivo */}
          <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs sm:text-sm font-extrabold uppercase tracking-widest px-4 py-2 rounded-full backdrop-blur-md">
            <Globe size={16} className="text-yellow-400" />
            <span>Importación & Distribución Directa de EE.UU.</span>
          </div>

          {/* Título Principal Requerido */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15]">
            Importamos calidad <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 via-yellow-300 to-yellow-400">
              desde Estados Unidos
            </span>{" "}
            <br />
            para tu negocio.
          </h1>

          {/* Texto Descriptivo Requerido */}
          <p className="text-lg sm:text-xl text-slate-200 leading-relaxed font-medium max-w-2xl mx-auto">
            Tecnología, hogar, cocina, herramientas y mucho más, con productos importados directamente desde EE.UU.
          </p>

          {/* Botones Requeridos */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              href="/catalogo"
              className="w-full sm:w-auto bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-black px-9 py-4.5 rounded-2xl transition duration-200 shadow-xl shadow-yellow-400/20 flex items-center justify-center gap-3 text-base group"
            >
              <span>Explorar Catálogo</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="/contacto"
              className="w-full sm:w-auto bg-transparent hover:bg-white/10 text-white font-black px-9 py-4.5 rounded-2xl transition duration-200 border-2 border-white flex items-center justify-center gap-2 text-base backdrop-blur-sm"
            >
              <PhoneCall size={18} className="text-yellow-400" />
              <span>Contáctanos</span>
            </Link>
          </div>
        </div>

        {/* 2. Hero con Estadísticas: 4 Tarjetas Pequeñas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 pt-6">
          
          {/* Tarjeta 1: +500 productos */}
          <div className="bg-white/95 backdrop-blur-md text-slate-900 p-6 rounded-2xl shadow-xl border border-white/50 flex items-center gap-4 hover:scale-[1.02] transition duration-300">
            <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center shrink-0 border border-blue-100 shadow-inner">
              <Package size={24} />
            </div>
            <div>
              <h3 className="font-black text-xl text-slate-900">+500 productos</h3>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">Catálogo en expansión</p>
            </div>
          </div>

          {/* Tarjeta 2: +120 clientes */}
          <div className="bg-white/95 backdrop-blur-md text-slate-900 p-6 rounded-2xl shadow-xl border border-white/50 flex items-center gap-4 hover:scale-[1.02] transition duration-300">
            <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center shrink-0 border border-blue-100 shadow-inner">
              <Users size={24} />
            </div>
            <div>
              <h3 className="font-black text-xl text-slate-900">+120 clientes</h3>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">Empresas & Familias</p>
            </div>
          </div>

          {/* Tarjeta 3: Envíos a todo EE.UU. */}
          <div className="bg-white/95 backdrop-blur-md text-slate-900 p-6 rounded-2xl shadow-xl border border-white/50 flex items-center gap-4 hover:scale-[1.02] transition duration-300">
            <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center shrink-0 border border-blue-100 shadow-inner">
              <Truck size={24} />
            </div>
            <div>
              <h3 className="font-black text-base text-slate-900">Envíos a todo EE.UU.</h3>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">Despacho garantizado</p>
            </div>
          </div>

          {/* Tarjeta 4: Atención personalizada */}
          <div className="bg-white/95 backdrop-blur-md text-slate-900 p-6 rounded-2xl shadow-xl border border-white/50 flex items-center gap-4 hover:scale-[1.02] transition duration-300">
            <div className="w-12 h-12 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center shrink-0 border border-blue-100 shadow-inner">
              <Star size={24} className="fill-blue-700 text-blue-700" />
            </div>
            <div>
              <h3 className="font-black text-base text-slate-900">Atención personalizada</h3>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">Soporte directo</p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}