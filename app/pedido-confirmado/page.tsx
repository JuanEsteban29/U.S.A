"use client";

import Link from "next/link";
import Image from "next/image";
import Navbar from "../components/Navbar";
import { useOrder } from "../context/OrderContext";
import { STORE_CONFIG } from "../config/storeConfig";
import {
  CheckCircle2,
  Printer,
  ShoppingBag,
  Truck,
  CreditCard,
  MapPin,
  User,
  Calendar,
  FileText,
  MessageSquare,
  ArrowRight,
  ExternalLink,
} from "lucide-react";

export default function PedidoConfirmadoPage() {
  const { ultimaOrden } = useOrder();

  if (!ultimaOrden) {
    return (
      <>
        <Navbar />
        <main className="max-w-4xl mx-auto px-6 py-20 text-center">
          <div className="bg-white rounded-3xl p-12 shadow-lg border border-gray-100 max-w-lg mx-auto">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
              No se encontró un pedido reciente
            </h2>
            <p className="text-gray-500 mb-8">
              No hay registros de compras recientes en esta sesión.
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

  const {
    id,
    fecha,
    cliente,
    metodoPago,
    items,
    subtotal,
    impuestos,
    envio,
    total,
  } = ultimaOrden;

  // Generar mensaje estructurado de WhatsApp
  const construirMensajeWhatsApp = () => {
    const listaItemsText = items
      .map(
        (item) =>
          `• *${item.cantidad}x ${item.nombre}* - $${(item.precio * item.cantidad).toLocaleString("es-CL")}`
      )
      .join("\n");

    const mensaje = `🛒 *NUEVO PEDIDO EN ${STORE_CONFIG.nombreTienda.toUpperCase()}*

📋 *Orden N°:* ${id}
📅 *Fecha:* ${fecha}

👤 *DATOS DEL CLIENTE:*
• *Nombre:* ${cliente.nombreCompleto}
• *Teléfono:* ${cliente.telefono}
• *Email:* ${cliente.email}
• *Dirección:* ${cliente.direccion}, ${cliente.ciudad}, ${cliente.estadoProvincia} (CP: ${cliente.codigoPostal})
${cliente.notasPedido ? `• *Notas:* ${cliente.notasPedido}\n` : ""}
🛍️ *PRODUCTOS COMPRADOS:*
${listaItemsText}

💰 *RESUMEN DE PAGO:*
• *Subtotal:* $${subtotal.toLocaleString("es-CL")}
• *IVA (19%):* $${impuestos.toLocaleString("es-CL")}
• *Envío:* GRATIS
• *TOTAL A PAGAR:* *$${total.toLocaleString("es-CL")}*

💳 *Método de Pago:* ${metodoPago.toUpperCase()}

¡Muchas gracias por su compra! Quedo a la espera de sus instrucciones para la entrega.`;

    const telefonoLimpio = STORE_CONFIG.whatsappNumber.replace(/[^0-9]/g, "");
    return `https://wa.me/${telefonoLimpio}?text=${encodeURIComponent(mensaje)}`;
  };

  const getNombreMetodoPago = (metodo: string) => {
    switch (metodo) {
      case "tarjeta":
        return "Tarjeta de Crédito / Débito (Stripe)";
      case "paypal":
        return "PayPal Express";
      case "whatsapp":
        return "Pedido por WhatsApp";
      case "transferencia":
        return "Transferencia Bancaria Directa";
      default:
        return metodo;
    }
  };

  return (
    <>
      <Navbar />

      <main className="max-w-5xl mx-auto px-6 py-12 flex-1 w-full">
        {/* Banner Principal de Éxito */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-xl border border-gray-100 text-center mb-10 space-y-6">
          <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 size={56} />
          </div>

          <div className="space-y-2">
            <span className="bg-green-100 text-green-800 font-bold text-xs uppercase tracking-wider px-4 py-1.5 rounded-full">
              ¡Pedido Registrado con Éxito!
            </span>
            <h1 className="text-4xl sm:text-5xl font-black text-gray-900 pt-2">
              Gracias por tu Compra
            </h1>
            <p className="text-gray-500 text-lg max-w-md mx-auto">
              Tu pedido ha sido procesado correctamente. Puedes enviarnos el resumen directamente a nuestro WhatsApp oficial.
            </p>
          </div>

          {/* Código de Orden Destacado */}
          <div className="bg-blue-50 border-2 border-dashed border-blue-300 rounded-2xl p-6 inline-block max-w-md w-full">
            <p className="text-xs font-bold text-blue-700 uppercase tracking-widest">
              Número de Orden Único
            </p>
            <p className="text-3xl font-black text-blue-900 tracking-wider mt-1 select-all">
              {id}
            </p>
            <p className="text-xs text-gray-500 mt-2 flex items-center justify-center gap-1">
              <Calendar size={14} /> {fecha}
            </p>
          </div>

          {/* Botonera Principal de Acción */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 max-w-xl mx-auto">
            {/* BOTÓN WHATSAPP DESTACADO */}
            <a
              href={construirMensajeWhatsApp()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2.5 bg-green-600 hover:bg-green-700 text-white font-extrabold py-4 px-8 rounded-2xl transition shadow-lg hover:shadow-green-200 text-base active:scale-95"
            >
              <MessageSquare size={22} />
              Enviar pedido por WhatsApp
              <ExternalLink size={18} />
            </a>

            <button
              onClick={() => window.print()}
              className="w-full sm:w-auto flex items-center justify-center gap-2 border-2 border-gray-300 text-gray-700 hover:bg-gray-100 font-bold py-4 px-6 rounded-2xl transition"
            >
              <Printer size={18} /> Imprimir
            </button>
          </div>
        </div>

        {/* Resumen Detallado de la Orden (2 Columnas) */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Datos del Cliente y Despacho */}
          <div className="bg-white rounded-3xl p-8 shadow-md border border-gray-100 space-y-6">
            <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
              <User className="text-blue-700" size={20} /> Datos del Cliente
            </h3>

            <div className="space-y-3 text-sm text-gray-700">
              <p>
                <strong className="text-gray-900">Nombre Completo:</strong> {cliente.nombreCompleto}
              </p>
              <p>
                <strong className="text-gray-900">Correo Electrónico:</strong> {cliente.email}
              </p>
              <p>
                <strong className="text-gray-900">Teléfono:</strong> {cliente.telefono}
              </p>
            </div>

            <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2 pt-2">
              <MapPin className="text-blue-700" size={20} /> Dirección de Despacho
            </h3>

            <div className="space-y-3 text-sm text-gray-700">
              <p>
                <strong className="text-gray-900">Dirección:</strong> {cliente.direccion}
              </p>
              <p>
                <strong className="text-gray-900">Ciudad / Región:</strong> {cliente.ciudad},{" "}
                {cliente.estadoProvincia}
              </p>
              <p>
                <strong className="text-gray-900">Código Postal:</strong> {cliente.codigoPostal}
              </p>
              {cliente.notasPedido && (
                <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-200 mt-2">
                  <p className="font-bold text-gray-800 text-xs flex items-center gap-1">
                    <FileText size={14} /> Notas Adicionales:
                  </p>
                  <p className="text-xs text-gray-600 italic mt-1">&quot;{cliente.notasPedido}&quot;</p>
                </div>
              )}
            </div>

            <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2 pt-2">
              <CreditCard className="text-blue-700" size={20} /> Forma de Pago
            </h3>

            <p className="text-sm font-semibold text-gray-800 bg-gray-50 p-3 rounded-xl border border-gray-200">
              {getNombreMetodoPago(metodoPago)}
            </p>
          </div>

          {/* Resumen de Productos e Importe */}
          <div className="bg-white rounded-3xl p-8 shadow-md border border-gray-100 space-y-6 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
                <Truck className="text-blue-700" size={20} /> Resumen de Productos ({items.length})
              </h3>

              <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto pr-2 mt-4 space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="pt-3 flex items-center justify-between gap-4 text-sm">
                    <div className="flex items-center gap-3">
                      <div className="relative w-14 h-14 bg-gray-50 rounded-xl overflow-hidden shrink-0 border border-gray-200">
                        <Image src={item.imagen} alt={item.nombre} fill className="object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 line-clamp-1">{item.nombre}</p>
                        <p className="text-xs text-gray-500">
                          {item.cantidad} x ${item.precio.toLocaleString("es-CL")}
                        </p>
                      </div>
                    </div>
                    <span className="font-extrabold text-blue-700 shrink-0">
                      ${(item.precio * item.cantidad).toLocaleString("es-CL")}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="border-t border-gray-200 pt-4 space-y-2 text-sm bg-gray-50 p-4 rounded-2xl">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">${subtotal.toLocaleString("es-CL")}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Impuestos (IVA 19%)</span>
                  <span className="font-semibold text-gray-900">${impuestos.toLocaleString("es-CL")}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Envío</span>
                  <span className="text-green-600 font-semibold">GRATIS</span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex justify-between text-xl font-black text-gray-900">
                  <span>Total Pedido</span>
                  <span className="text-blue-700">${total.toLocaleString("es-CL")}</span>
                </div>
              </div>

              <Link
                href="/catalogo"
                className="w-full flex items-center justify-center gap-2 border-2 border-blue-700 text-blue-700 hover:bg-blue-50 font-bold py-3.5 rounded-xl transition"
              >
                <ShoppingBag size={18} /> Explorar Más Productos <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
