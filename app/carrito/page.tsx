"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
  CreditCard,
  CheckCircle2,
  X,
  ArrowLeft,
} from "lucide-react";

export default function CarritoPage() {
  const {
    carrito,
    aumentarCantidad,
    disminuirCantidad,
    eliminarDelCarrito,
    vaciarCarrito,
    totalPrecio,
    totalItems,
  } = useCart();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isOrderComplete, setIsOrderComplete] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    direccion: "",
    ciudad: "",
    tarjeta: "",
  });

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setIsOrderComplete(true);
      vaciarCarrito();
    }, 2000);
  };

  const shippingCost = 0; // Envío Gratis
  const finalTotal = totalPrecio + shippingCost;

  return (
    <>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12 flex-1 w-full">
        {/* Header Breadcrumb */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/catalogo"
            className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-blue-700 transition"
          >
            <ArrowLeft size={18} /> Continuar comprando
          </Link>
        </div>

        <h1 className="text-4xl font-extrabold text-gray-900 mb-8 flex items-center gap-3">
          <ShoppingBag className="text-blue-700" size={36} />
          Carrito de Compras
          <span className="text-lg font-medium text-gray-500 bg-gray-200 px-3 py-1 rounded-full">
            {totalItems} {totalItems === 1 ? "producto" : "productos"}
          </span>
        </h1>

        {useCart().loading ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-lg border border-gray-100 max-w-2xl mx-auto my-8 space-y-4 animate-pulse">
            <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto" />
            <div className="h-6 bg-gray-200 rounded-lg w-1/2 mx-auto" />
            <div className="h-4 bg-gray-200 rounded-lg w-3/4 mx-auto" />
          </div>
        ) : carrito.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-lg border border-gray-100 max-w-2xl mx-auto my-8">
            <div className="w-24 h-24 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag size={48} />
            </div>

            <h2 className="text-3xl font-extrabold text-gray-900">
              Tu carrito está vacío.
            </h2>

            <p className="text-gray-500 mt-3 text-lg max-w-md mx-auto">
              Aún no has añadido productos. Explora nuestro catálogo de importaciones exclusivas y llena tu carrito.
            </p>

            <Link href="/catalogo">
              <button className="mt-8 bg-blue-700 hover:bg-blue-800 text-white font-bold px-8 py-4 rounded-2xl transition shadow-lg hover:shadow-blue-200">
                Explorar Catálogo
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Lista de Productos (2 Columnas) */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center bg-white px-6 py-4 rounded-2xl border border-gray-100 shadow-sm">
                <span className="font-bold text-gray-700">Productos Seleccionados</span>
                <button
                  onClick={vaciarCarrito}
                  className="text-sm font-semibold text-red-600 hover:text-red-700 flex items-center gap-1.5 transition"
                >
                  <Trash2 size={16} /> Vaciar Carrito
                </button>
              </div>

              {carrito.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 flex flex-col sm:flex-row items-center gap-6 transition hover:shadow-lg"
                >
                  <div className="relative w-32 h-32 bg-gray-50 rounded-2xl overflow-hidden shrink-0 border border-gray-200">
                    <Image
                      src={item.imagen}
                      alt={item.nombre}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 text-center sm:text-left space-y-2">
                    <h3 className="text-xl font-bold text-gray-900">
                      {item.nombre}
                    </h3>
                    <p className="text-2xl font-black text-blue-700">
                      ${item.precio.toLocaleString("es-CL")}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-green-600 font-semibold">
                      <Truck size={14} /> Envío Internacional Gratis
                    </div>
                  </div>

                  {/* Selector de Cantidad */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-gray-300 rounded-xl bg-gray-50 overflow-hidden">
                      <button
                        onClick={() => disminuirCantidad(item.id)}
                        className="px-3 py-2 hover:bg-gray-200 text-gray-700 transition"
                        aria-label="Disminuir cantidad"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="px-4 font-bold text-lg text-gray-900">
                        {item.cantidad}
                      </span>
                      <button
                        onClick={() => aumentarCantidad(item.id)}
                        className="px-3 py-2 hover:bg-gray-200 text-gray-700 transition"
                        aria-label="Aumentar cantidad"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <button
                      onClick={() => eliminarDelCarrito(item.id)}
                      className="p-3 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
                      title="Eliminar producto"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Resumen de Orden (1 Columna) */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100 space-y-6 sticky top-28">
                <h2 className="text-2xl font-bold text-gray-900 border-b border-gray-100 pb-4">
                  Resumen del Pedido
                </h2>

                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal ({totalItems} items)</span>
                    <span className="font-semibold text-gray-900">
                      ${totalPrecio.toLocaleString("es-CL")}
                    </span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Envío</span>
                    <span className="text-green-600 font-semibold">GRATIS</span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Garantía de Importación</span>
                    <span className="text-gray-900 font-semibold">Incluida</span>
                  </div>

                  <div className="border-t border-gray-200 pt-4 flex justify-between items-baseline">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-3xl font-black text-blue-700">
                      ${finalTotal.toLocaleString("es-CL")}
                    </span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="w-full flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-bold py-4 rounded-2xl transition shadow-lg hover:shadow-blue-200 active:scale-95 text-lg"
                >
                  Proceder al Pago <ArrowRight size={20} />
                </Link>

                <div className="pt-4 border-t border-gray-100 space-y-3">
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <ShieldCheck size={20} className="text-blue-600 shrink-0" />
                    <span>Pago 100% Seguro y Encriptado con garantía LUXORA</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <Truck size={20} className="text-green-600 shrink-0" />
                    <span>Despacho expreso a todo el país</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modal de Simulación de Checkout */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden relative">
            <button
              onClick={() => {
                setIsCheckoutOpen(false);
                setIsOrderComplete(false);
              }}
              className="absolute top-5 right-5 p-2 text-gray-400 hover:text-gray-700 bg-gray-100 rounded-full transition"
            >
              <X size={20} />
            </button>

            {isOrderComplete ? (
              <div className="p-8 text-center space-y-6 py-12">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={50} />
                </div>
                <h3 className="text-3xl font-extrabold text-gray-900">
                  ¡Pedido Confirmado!
                </h3>
                <p className="text-gray-600 text-sm max-w-xs mx-auto">
                  Gracias por tu compra en LUXORA Global Import. Hemos enviado los detalles a tu correo electrónico.
                </p>
                <div className="bg-gray-50 p-4 rounded-2xl text-left text-xs space-y-2 border border-gray-200">
                  <p className="font-bold text-gray-700">Resumen:</p>
                  <p>Comprador: {formData.nombre || "Cliente LUXORA"}</p>
                  <p>Dirección: {formData.direccion || "Dirección registrada"}</p>
                  <p className="font-bold text-blue-700">Monto Pagado: ${finalTotal.toLocaleString("es-CL")}</p>
                </div>
                <button
                  onClick={() => {
                    setIsCheckoutOpen(false);
                    setIsOrderComplete(false);
                  }}
                  className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-3.5 rounded-xl transition"
                >
                  Volver a la Tienda
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="p-8 space-y-5">
                <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
                  <CreditCard className="text-blue-700" size={28} />
                  <div>
                    <h3 className="text-xl font-extrabold text-gray-900">
                      Finalizar Compra
                    </h3>
                    <p className="text-xs text-gray-500">
                      Total a pagar: <strong className="text-blue-700">${finalTotal.toLocaleString("es-CL")}</strong>
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Nombre Completo
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Juan Pérez"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-700 focus:outline-none text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="juan@ejemplo.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-700 focus:outline-none text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Dirección de Envío
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Av. Principal 123"
                        value={formData.direccion}
                        onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-700 focus:outline-none text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Ciudad / Región
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Santiago"
                        value={formData.ciudad}
                        onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-700 focus:outline-none text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Número de Tarjeta (Simulación)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="4532 •••• •••• 8892"
                      value={formData.tarjeta}
                      onChange={(e) => setFormData({ ...formData, tarjeta: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-700 focus:outline-none text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-bold py-4 rounded-xl transition shadow-lg flex items-center justify-center gap-2 mt-4"
                >
                  {isProcessing ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                      </svg>
                      Procesando Pago...
                    </span>
                  ) : (
                    `Pagar $${finalTotal.toLocaleString("es-CL")}`
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}