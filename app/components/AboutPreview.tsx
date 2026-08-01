import Image from "next/image";
import Link from "next/link";
import { Building2, ArrowRight, CheckCircle2 } from "lucide-react";

export default function AboutPreview() {
  return (
    <section className="bg-white py-24 px-6 border-b border-slate-100">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        
        {/* Lado Izquierdo: Imagen del Warehouse */}
        <div className="relative h-80 sm:h-[420px] rounded-3xl overflow-hidden shadow-2xl border-4 border-white group">
          <Image
            src="/images/hero-forklift-v2.jpg"
            alt="LUXORA Global Import Warehouse"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-[50%_35%] group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 p-4 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 text-white">
            <p className="font-extrabold text-sm">LUXORA Global Headquarters</p>
            <p className="text-xs text-blue-200">Importación directa y almacenamiento certificado</p>
          </div>
        </div>

        {/* Lado Derecho: Texto corto & CTA */}
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 text-blue-600 font-extrabold text-xs uppercase tracking-widest bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100">
            <Building2 size={16} />
            <span>Sobre Nuestra Empresa</span>
          </div>

          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 leading-tight tracking-tight">
            Comprometidos con acercar la mejor calidad internacional a tu hogar.
          </h2>

          <p className="text-slate-600 leading-relaxed text-base sm:text-lg">
            En <strong>LUXORA Global Import</strong> eliminamos intermediarios innecesarios para ofrecer tarifas transparentes, procesos seguros y respaldo de garantía en cada compra.
          </p>

          <div className="space-y-3 pt-2 text-slate-700 text-sm font-semibold">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="text-emerald-500 shrink-0" size={18} />
              <span>Importación transparente con tarifas competitivas</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="text-emerald-500 shrink-0" size={18} />
              <span>Soporte dedicado y garantía certificada</span>
            </div>
          </div>

          <div className="pt-4">
            <Link
              href="/nosotros"
              className="inline-flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-8 py-4 rounded-2xl transition shadow-lg shadow-blue-600/20 text-base group"
            >
              <span>Conoce más</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}
