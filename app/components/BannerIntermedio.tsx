import Link from "next/link";
import { PhoneCall } from "lucide-react";

export default function BannerIntermedio() {
  return (
    <section className="bg-slate-900 text-white py-20 px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/30 via-slate-900 to-slate-950 pointer-events-none" />

      <div className="max-w-5xl mx-auto text-center relative z-10 space-y-8">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
          Importamos directamente desde Estados Unidos <br className="hidden sm:inline" />
          <span className="text-yellow-400">para ofrecer calidad y los mejores precios.</span>
        </h2>

        <div className="pt-2">
          <Link
            href="/contacto"
            className="inline-flex items-center gap-3 bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-black px-10 py-4.5 rounded-2xl transition duration-200 shadow-xl shadow-yellow-400/20 text-base"
          >
            <PhoneCall size={20} />
            <span>Contáctanos</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
