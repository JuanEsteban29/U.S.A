import { Truck, Trophy, ShieldCheck, Handshake } from "lucide-react";

export default function WhyChooseUs() {
  return (
    <section className="bg-slate-50 py-24 px-6 border-y border-slate-100">
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* Encabezado */}
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <span className="text-xs font-black text-blue-700 uppercase tracking-widest bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100">
            Nuestras Ventajas Competitivas
          </span>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
            ¿Por qué elegir LUXORA?
          </h2>
          <p className="text-slate-600 text-base sm:text-lg">
            Somos tu socio estratégico de importación directa desde Estados Unidos, garantizando calidad y respaldo en cada pedido.
          </p>
        </div>

        {/* 4 Tarjetas de Beneficios */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Tarjeta 1: Envíos rápidos */}
          <div className="bg-white rounded-3xl p-8 shadow-md hover:shadow-2xl border border-slate-100 hover:-translate-y-2 transition duration-300 space-y-5 text-center group">
            <div className="w-16 h-16 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center mx-auto group-hover:bg-blue-600 group-hover:text-white transition duration-300 shadow-inner">
              <Truck size={32} />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">Envíos rápidos</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              Despachos garantizados y logística ágil a todo el país.
            </p>
          </div>

          {/* Tarjeta 2: Productos importados */}
          <div className="bg-white rounded-3xl p-8 shadow-md hover:shadow-2xl border border-slate-100 hover:-translate-y-2 transition duration-300 space-y-5 text-center group">
            <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto group-hover:bg-amber-500 group-hover:text-white transition duration-300 shadow-inner">
              <Trophy size={32} />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">Productos importados</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              Catálogo 100% original con estándares de calidad de EE.UU.
            </p>
          </div>

          {/* Tarjeta 3: Compra segura */}
          <div className="bg-white rounded-3xl p-8 shadow-md hover:shadow-2xl border border-slate-100 hover:-translate-y-2 transition duration-300 space-y-5 text-center group">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto group-hover:bg-emerald-600 group-hover:text-white transition duration-300 shadow-inner">
              <ShieldCheck size={32} />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">Compra segura</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              Procesos protegidos, transparentes y con garantía directa.
            </p>
          </div>

          {/* Tarjeta 4: Atención personalizada */}
          <div className="bg-white rounded-3xl p-8 shadow-md hover:shadow-2xl border border-slate-100 hover:-translate-y-2 transition duration-300 space-y-5 text-center group">
            <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto group-hover:bg-purple-600 group-hover:text-white transition duration-300 shadow-inner">
              <Handshake size={32} />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">Atención personalizada</h3>
            <p className="text-slate-500 text-sm leading-relaxed">
              Asesoría dedicada para familias y negocios en todo momento.
            </p>
          </div>

        </div>

      </div>
    </section>
  );
}
