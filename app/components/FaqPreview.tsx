"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, HelpCircle, ArrowRight } from "lucide-react";

export default function FaqPreview() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      pregunta: "¿Cómo se coordinan los pagos y las entregas?",
      respuesta:
        "Una vez realizado el pedido en nuestra tienda, nuestro equipo te contactará directamente por WhatsApp o teléfono para brindarte los datos de transferencia (ACH/Wire, Zelle) o coordinar el pago contra entrega.",
    },
    {
      pregunta: "¿Los productos son originales e importados de EE.UU.?",
      respuesta:
        "Sí, todos nuestros productos son 100% originales e importados directamente desde nuestros almacenes principales en Estados Unidos con garantía certificada.",
    },
    {
      pregunta: "¿Cuál es el tiempo promedio de entrega?",
      respuesta:
        "El tiempo estándar de procesamiento y entrega oscila entre 3 a 5 días hábiles según la ubicación geográfica de despacho.",
    },
  ];

  const toggleFaq = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="bg-slate-50 py-24 px-6 border-b border-slate-100">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {/* Encabezado */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 text-blue-600 font-extrabold text-xs uppercase tracking-widest bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100">
            <HelpCircle size={16} />
            <span>Resuelve tus Dudas</span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
            Preguntas Frecuentes
          </h2>
          <p className="text-slate-600 text-base sm:text-lg">
            Respuestas rápidas a las consultas más comunes de nuestros clientes.
          </p>
        </div>

        {/* Acordeón de 3 preguntas */}
        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;

            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm transition-all duration-200"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-6 text-left font-bold text-slate-900 text-lg flex items-center justify-between gap-4 hover:text-blue-600 transition"
                >
                  <span>{faq.pregunta}</span>
                  <ChevronDown
                    size={20}
                    className={`text-slate-400 transition-transform duration-300 shrink-0 ${
                      isOpen ? "rotate-180 text-blue-600" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-0 text-slate-600 text-sm leading-relaxed border-t border-slate-100 animate-fade-in">
                    {faq.respuesta}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Botón Ver Todas */}
        <div className="text-center pt-4">
          <Link
            href="/preguntas-frecuentes"
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-blue-600 text-white font-extrabold px-8 py-4 rounded-2xl transition duration-200 text-sm shadow-md group"
          >
            <span>Ver todas las preguntas</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

      </div>
    </section>
  );
}
