import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Navbar from "../components/Navbar";
import {
  Target,
  Eye,
  Award,
  Zap,
  ShieldCheck,
  Headphones,
  Leaf,
  HeartHandshake,
  Truck,
  Lock,
  Users,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Building2,
  Globe2,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Sobre Nosotros - LUXORA Global Import",
  description:
    "Conoce la historia, misión, visión y valores corporativos de LUXORA Global Import.",
};

// Valores Corporativos
const valoresCorporativos = [
  {
    titulo: "Calidad Premium",
    descripcion: "Seleccionamos minuciosamente cada artículo para garantizar estándares de excelencia superior.",
    icono: Award,
    color: "from-blue-600 to-indigo-600",
  },
  {
    titulo: "Innovación Constante",
    descripcion: "Mantenemos nuestro catálogo actualizado con las últimas tendencias tecnológicas y del mercado.",
    icono: Zap,
    color: "from-amber-500 to-orange-600",
  },
  {
    titulo: "Confianza Absoluta",
    descripcion: "Transparencia total en precios, tiempos de envío y seguridad de datos en cada transacción.",
    icono: ShieldCheck,
    color: "from-emerald-600 to-teal-600",
  },
  {
    titulo: "Atención al Cliente",
    descripcion: "Soporte personalizado pre y post-venta disponible para guiarte en todo momento.",
    icono: Headphones,
    color: "from-purple-600 to-pink-600",
  },
  {
    titulo: "Responsabilidad",
    descripcion: "Prácticas sostenibles de embalaje y compromiso ético con nuestros proveedores.",
    icono: Leaf,
    color: "from-green-600 to-emerald-600",
  },
  {
    titulo: "Compromiso Total",
    descripcion: "Garantía de satisfacción respaldada por políticas de devolución claras y flexibles.",
    icono: HeartHandshake,
    color: "from-rose-600 to-red-600",
  },
];

// Razones Por Qué Elegirnos
const razonesElegirnos = [
  {
    titulo: "Productos de Calidad Garantizada",
    descripcion: "Todos nuestros productos cuentan con certificación internacional e inspección de origen.",
    icono: Sparkles,
  },
  {
    titulo: "Envíos Rápida y Seguros",
    descripcion: "Despachos optimizados con seguimiento en tiempo real directamente a tu puerta.",
    icono: Truck,
  },
  {
    titulo: "Pagos 100% Protegidos",
    descripcion: "Coordinación de pago transparente y directa respaldada por nuestra empresa.",
    icono: Lock,
  },
  {
    titulo: "Atención Personalizada",
    descripcion: "Un equipo humano dedicado a responder tus dudas y brindarte la mejor experiencia.",
    icono: Users,
  },
  {
    titulo: "Garantía LUXORA Global",
    descripcion: "Respaldo integral de devolución o reemplazo ante cualquier eventualidad con tu compra.",
    icono: CheckCircle2,
  },
];

export default function NosotrosPage() {
  return (
    <>
      <Navbar />

      <main className="bg-slate-50 min-h-screen text-slate-800">
        {/* ====================================
            HERO SECTION
           ==================================== */}
        <section className="relative bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white py-20 lg:py-28 px-6 overflow-hidden">
          {/* Elementos Decorativos de Fondo */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-yellow-400/10 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />

          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center relative z-10">
            <div className="space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-blue-800/60 border border-blue-700/80 px-4 py-1.5 rounded-full text-xs font-bold text-yellow-400 tracking-wider uppercase backdrop-blur-sm">
                <Globe2 size={16} />
                <span>LUXORA Global Import</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                Sobre <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-500">Nosotros</span>
              </h1>

              <p className="text-blue-100 text-lg sm:text-xl max-w-2xl mx-auto lg:mx-0 font-medium leading-relaxed">
                Conoce nuestra historia, misión y el compromiso inquebrantable que asumimos día a día con cada uno de nuestros clientes.
              </p>

              <div className="pt-4 flex flex-wrap justify-center lg:justify-start gap-4">
                <Link
                  href="/catalogo"
                  className="bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black px-8 py-4 rounded-2xl transition shadow-lg shadow-yellow-500/20 flex items-center gap-2 text-base active:scale-95"
                >
                  Explorar Catálogo <ArrowRight size={18} />
                </Link>
                <Link
                  href="#quienes-somos"
                  className="bg-blue-800/80 hover:bg-blue-800 text-white font-bold px-8 py-4 rounded-2xl transition border border-blue-700 backdrop-blur-sm text-base"
                >
                  Conocer Historia
                </Link>
              </div>
            </div>

            {/* Imagen Principal Hero */}
            <div className="relative mx-auto lg:ml-auto max-w-md lg:max-w-none w-full">
              <div className="relative h-80 sm:h-96 rounded-3xl overflow-hidden shadow-2xl border-4 border-white/10 group">
                <Image
                  src="/images/warehouse.jpg"
                  alt="LUXORA Global Import Warehouse"
                  fill
                  priority
                  className="object-cover group-hover:scale-105 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-white">
                  <p className="font-bold text-sm">LUXORA Global Headquarters</p>
                  <p className="text-xs text-blue-200">Importaciones directas y garantía certificada</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================
            QUIÉNES SOMOS
           ==================================== */}
        <section id="quienes-somos" className="py-20 px-6 max-w-7xl mx-auto">
          <div className="bg-white rounded-3xl p-8 sm:p-12 lg:p-16 shadow-xl border border-slate-100 grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 text-blue-600 font-extrabold text-sm uppercase tracking-wider">
                <Building2 size={18} />
                <span>Nuestra Trayectoria</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
                ¿Quiénes Somos?
              </h2>

              <div className="space-y-4 text-slate-600 leading-relaxed text-base">
                <p>
                  En <strong className="text-slate-900">LUXORA Global Import</strong>, somos una plataforma de comercio electrónico comprometida con acercar los productos más innovadores, funcionales y de alta calidad directamente desde los principales mercados internacionales hasta la puerta de tu hogar.
                </p>
                <p>
                  Nacimos con la firme convicción de romper las barreras de importación tradicional, eliminando intermediarios innecesarios para ofrecer tarifas justas, procesos transparentes y un respaldo de garantía integral en cada compra.
                </p>
                <p>
                  A lo largo de los años, nos hemos consolidado como una tienda de confianza para miles de familias y profesionales que buscan excelencia, rapidez en la entrega y atención personalizada ante cualquier inquietud.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 space-y-2 text-center">
                <span className="text-4xl font-black text-blue-700 block">+15,000</span>
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Clientes Satisfechos</span>
              </div>

              <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 space-y-2 text-center">
                <span className="text-4xl font-black text-amber-600 block">+500</span>
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Productos en Catálogo</span>
              </div>

              <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 space-y-2 text-center">
                <span className="text-4xl font-black text-emerald-600 block">100%</span>
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Garantía Protegida</span>
              </div>

              <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100 space-y-2 text-center">
                <span className="text-4xl font-black text-purple-600 block">24/7</span>
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Soporte Continuo</span>
              </div>
            </div>
          </div>
        </section>

        {/* ====================================
            MISIÓN Y VISIÓN
           ==================================== */}
        <section className="py-12 px-6 max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Tarjeta Misión */}
            <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden space-y-6">
              <div className="w-16 h-16 bg-blue-800/80 border border-blue-700/80 rounded-2xl flex items-center justify-center text-yellow-400">
                <Target size={36} />
              </div>

              <h3 className="text-3xl font-black tracking-tight">Nuestra Misión</h3>

              <p className="text-blue-100 text-base leading-relaxed">
                Facilitar el acceso a productos globales de alta gama a precios competitivos, brindando una experiencia de compra en línea ágil, segura y respaldada por un servicio al cliente humano, eficiente y transparente.
              </p>
            </div>

            {/* Tarjeta Visión */}
            <div className="bg-gradient-to-br from-slate-900 to-blue-950 text-white rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden space-y-6">
              <div className="w-16 h-16 bg-slate-800/80 border border-slate-700/80 rounded-2xl flex items-center justify-center text-yellow-400">
                <Eye size={36} />
              </div>

              <h3 className="text-3xl font-black tracking-tight">Nuestra Visión</h3>

              <p className="text-blue-100 text-base leading-relaxed">
                Convertirnos en la plataforma de e-commerce e importaciones líder en la región, reconocida internacionalmente por nuestra innovación constante, estándares de calidad innegociables y la lealtad de nuestros usuarios.
              </p>
            </div>
          </div>
        </section>

        {/* ====================================
            NUESTROS VALORES
           ==================================== */}
        <section className="py-20 px-6 max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <span className="text-xs font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100">
              Principios Fundamentales
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900">
              Nuestros Valores Corporativos
            </h2>
            <p className="text-slate-600 text-base">
              Los pilares que guían cada decisión en LUXORA y definen nuestro compromiso diario.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {valoresCorporativos.map((valor, idx) => {
              const IconComp = valor.icono;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl border border-slate-100 transition duration-300 space-y-4 group"
                >
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-r ${valor.color} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition duration-300`}
                  >
                    <IconComp size={28} />
                  </div>

                  <h4 className="text-xl font-bold text-slate-900">{valor.titulo}</h4>

                  <p className="text-slate-600 text-sm leading-relaxed">{valor.descripcion}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ====================================
            POR QUÉ ELEGIRNOS
           ==================================== */}
        <section className="bg-slate-900 text-white py-20 px-6">
          <div className="max-w-7xl mx-auto space-y-16">
            <div className="text-center max-w-3xl mx-auto space-y-4">
              <span className="text-xs font-black text-yellow-400 uppercase tracking-widest bg-slate-800 px-4 py-1.5 rounded-full border border-slate-700">
                Ventajas Competitivas
              </span>
              <h2 className="text-3xl sm:text-4xl font-black">
                ¿Por Qué Elegir LUXORA?
              </h2>
              <p className="text-slate-400 text-base">
                Razones por las que miles de compradores confían en nuestra tienda en línea día a día.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {razonesElegirnos.map((razon, idx) => {
                const IconComp = razon.icono;
                return (
                  <div
                    key={idx}
                    className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-8 space-y-4 hover:border-yellow-400/50 transition duration-300"
                  >
                    <div className="w-12 h-12 bg-blue-600/20 text-yellow-400 rounded-xl flex items-center justify-center border border-blue-500/30">
                      <IconComp size={26} />
                    </div>

                    <h4 className="text-lg font-bold text-white flex items-center gap-2">
                      <span className="text-yellow-400">✓</span> {razon.titulo}
                    </h4>

                    <p className="text-slate-400 text-sm leading-relaxed">{razon.descripcion}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ====================================
            LLAMADO A LA ACCIÓN (CTA)
           ==================================== */}
        <section className="py-20 px-6 max-w-7xl mx-auto">
          <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white rounded-3xl p-10 sm:p-16 text-center shadow-2xl relative overflow-hidden space-y-8 border border-blue-700/50">
            <div className="max-w-3xl mx-auto space-y-4">
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                ¿Listo para descubrir nuestros productos?
              </h2>

              <p className="text-blue-100 text-base sm:text-lg max-w-xl mx-auto font-medium">
                Explora el catálogo con las últimas tendencias internacionales o ponte en contacto con nuestro equipo especializado.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Link
                href="/catalogo"
                className="bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black px-9 py-4 rounded-2xl transition shadow-xl hover:shadow-yellow-400/20 text-base active:scale-95 flex items-center gap-2"
              >
                Ver Productos <ArrowRight size={18} />
              </Link>
              <Link
                href="/contacto"
                className="bg-white/10 hover:bg-white/20 text-white font-bold px-9 py-4 rounded-2xl transition border border-white/20 text-base backdrop-blur-md"
              >
                Contáctanos
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
