"use client";

import Link from "next/link";
import Navbar from "../components/Navbar";
import { useOrder } from "../context/OrderContext";
import {
  CheckCircle2,
  ShoppingBag,
  ArrowRight,
  Calendar,
  PackageCheck,
  MessageCircle,
  Building,
  Smartphone,
  Banknote,
  PhoneCall,
  CreditCard,
} from "lucide-react";

const formatMetodoPago = (metodo: string) => {
  switch (metodo) {
    case "ach_transfer":
      return { nombre: "Transferencia Bancaria (ACH / Wire Transfer)", icono: Building };
    case "zelle":
      return { nombre: "Zelle", icono: Smartphone };
    case "pago_contra_entrega":
      return { nombre: "Pago Contra Entrega", icono: Banknote };
    case "whatsapp":
      return { nombre: "Contactar por WhatsApp", icono: MessageCircle };
    case "telefono":
      return { nombre: "Contactar por Teléfono", icono: PhoneCall };
    default:
      return { nombre: metodo || "Coordinación Directa", icono: CreditCard };
  }
};

export default function PedidoExitosoPage() {
  const { ultimaOrden } = useOrder();

  if (!ultimaOrden) {
    return (
      <>
        <Navbar />
        <main className="max-w-4xl mx-auto px-6 py-20 text-center flex-1">
          <div className="bg-white rounded-3xl p-12 shadow-lg border border-gray-100 max-w-lg mx-auto space-y-6">
            <div className="w-20 h-20 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center mx-auto">
              <ShoppingBag size={40} />
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900">
              No hay pedidos recientes
            </h2>
            <p className="text-gray-500">
              No encontramos una compra reciente en esta sesión.
            </p>
            <Link
              href="/catalogo"
              className="inline-block bg-blue-700 hover:bg-blue-800 text-white font-bold px-8 py-4 rounded-xl transition shadow"
            >
              Ir al Catálogo
            </Link>
          </div>
        </main>
      </>
    );
  }

  const { id, fecha, total, metodoPago, cliente } = ultimaOrden;
  const metodoInfo = formatMetodoPago(metodoPago);
  const MetodoIcon = metodoInfo.icono;

  // Número corporativo de WhatsApp para la empresa en EE. UU. (editable)
  const whatsappEmpresa = "11234567890";
  const whatsappMensaje = encodeURIComponent(
    `Hola, acabo de realizar el pedido #${id} a nombre de ${cliente.nombreCompleto} por un total de $${total.toLocaleString("en-US")}. Me gustaría coordinar el pago.`
  );
  const whatsappUrl = `https://wa.me/${whatsappEmpresa}?text=${whatsappMensaje}`;

  return (
    <>
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 py-16 flex-1 w-full text-center space-y-8">
        <div className="bg-white rounded-3xl p-10 sm:p-14 shadow-xl border border-gray-100 space-y-6">
          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner animate-bounce">
            <CheckCircle2 size={56} />
          </div>

          <div className="space-y-3">
            <span className="bg-emerald-100 text-emerald-800 font-bold text-xs uppercase tracking-widest px-4 py-1.5 rounded-full">
              ¡Orden Registrada!
            </span>
            <h1 className="text-4xl font-black text-gray-900 pt-2">
              ¡Pedido recibido!
            </h1>
            <p className="text-gray-600 text-base max-w-md mx-auto leading-relaxed">
              Hemos recibido correctamente tu pedido. Nuestro equipo se pondrá en contacto contigo para coordinar el pago y el envío.
            </p>
          </div>

          {/* Tarjeta con el Resumen del Pedido */}
          <div className="bg-blue-50/60 border border-blue-200 rounded-2xl p-6 space-y-3 max-w-md mx-auto text-left">
            <div className="flex justify-between items-center text-sm border-b border-blue-200/60 pb-2">
              <span className="text-gray-500 font-semibold">Número del Pedido:</span>
              <strong className="text-blue-900 font-black text-base">{id}</strong>
            </div>

            <div className="flex justify-between items-center text-sm border-b border-blue-200/60 pb-2">
              <span className="text-gray-500 font-semibold flex items-center gap-1.5">
                <Calendar size={14} /> Fecha:
              </span>
              <strong className="text-gray-800 font-bold">{fecha}</strong>
            </div>

            <div className="flex justify-between items-center text-sm border-b border-blue-200/60 pb-2">
              <span className="text-gray-500 font-semibold flex items-center gap-1.5">
                <MetodoIcon size={14} /> Método de Pago:
              </span>
              <strong className="text-gray-900 font-bold">{metodoInfo.nombre}</strong>
            </div>

            <div className="flex justify-between items-center text-sm pt-1">
              <span className="text-gray-500 font-semibold">Total a Coordinar:</span>
              <strong className="text-blue-700 text-2xl font-black">${total.toLocaleString("en-US")}</strong>
            </div>
          </div>

          {/* BOTÓN DESTACADO DE WHATSAPP (Si el método es WhatsApp o para soporte directo) */}
          {metodoPago === "whatsapp" && (
            <div className="pt-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full max-w-md mx-auto flex items-center justify-center gap-3 bg-green-600 hover:bg-green-700 text-white font-extrabold py-4 px-8 rounded-2xl transition shadow-xl shadow-green-600/20 text-lg active:scale-95"
              >
                <MessageCircle size={24} />
                Contactar por WhatsApp
              </a>
            </div>
          )}

          {/* Botones de Acción Solicitados */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 border-t border-gray-100">
            <Link
              href="/mis-pedidos"
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-bold py-4 px-8 rounded-2xl transition shadow-lg text-base"
            >
              <PackageCheck size={20} /> Ver Mis Pedidos
            </Link>

            <Link
              href="/catalogo"
              className="w-full sm:w-auto flex items-center justify-center gap-2 border-2 border-gray-300 text-gray-700 hover:bg-gray-100 font-bold py-4 px-8 rounded-2xl transition text-base"
            >
              <ShoppingBag size={20} /> Seguir Comprando <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
