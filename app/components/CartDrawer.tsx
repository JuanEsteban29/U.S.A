"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "../context/CartContext";
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";

export default function CartDrawer() {
  const {
    carrito,
    isCartOpen,
    closeCart,
    aumentarCantidad,
    disminuirCantidad,
    eliminarDelCarrito,
    totalPrecio,
    totalItems,
    vaciarCarrito,
  } = useCart();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="px-6 py-5 bg-blue-900 text-white flex items-center justify-between shadow">
            <div className="flex items-center gap-3">
              <ShoppingBag size={24} className="text-yellow-400" />
              <h2 className="text-xl font-bold">Tu Carrito ({totalItems})</h2>
            </div>
            <button
              onClick={closeCart}
              aria-label="Cerrar carrito"
              className="p-2 hover:bg-blue-800 rounded-full transition text-gray-300 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          {/* List of Products */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {carrito.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
                  <ShoppingBag size={40} />
                </div>
                <h3 className="text-xl font-bold text-gray-800">
                  Tu carrito está vacío.
                </h3>
                <p className="text-gray-500 mt-2 text-sm max-w-xs">
                  Explora nuestro catálogo y descubre los mejores productos importados.
                </p>
                <button
                  onClick={closeCart}
                  className="mt-6 bg-blue-700 hover:bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-xl transition shadow"
                >
                  Explorar Productos
                </button>
              </div>
            ) : (
              carrito.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-3 bg-gray-50 rounded-2xl border border-gray-100 relative group hover:border-gray-300 transition"
                >
                  <div className="relative w-20 h-20 bg-white rounded-xl overflow-hidden shrink-0 border border-gray-200">
                    <Image
                      src={item.imagen}
                      alt={item.nombre}
                      fill
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-semibold text-gray-800 text-sm line-clamp-2">
                        {item.nombre}
                      </h4>
                      <p className="text-blue-700 font-bold text-base mt-1">
                        ${item.precio.toLocaleString("es-CL")}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-gray-300 rounded-lg bg-white overflow-hidden">
                        <button
                          onClick={() => disminuirCantidad(item.id)}
                          className="px-2 py-1 hover:bg-gray-100 text-gray-600 transition"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="px-3 text-sm font-semibold">
                          {item.cantidad}
                        </span>
                        <button
                          onClick={() => aumentarCantidad(item.id)}
                          className="px-2 py-1 hover:bg-gray-100 text-gray-600 transition"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        onClick={() => eliminarDelCarrito(item.id)}
                        className="text-gray-400 hover:text-red-600 p-1.5 transition"
                        title="Eliminar producto"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Summary */}
          {carrito.length > 0 && (
            <div className="p-6 bg-gray-50 border-t border-gray-200 space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-800">
                    ${totalPrecio.toLocaleString("es-CL")}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Envío</span>
                  <span className="text-green-600 font-semibold">GRATIS</span>
                </div>
                <div className="border-t border-gray-200 pt-2 flex justify-between text-lg font-bold text-gray-900">
                  <span>Total</span>
                  <span className="text-blue-700">
                    ${totalPrecio.toLocaleString("es-CL")}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link
                  href="/carrito"
                  onClick={closeCart}
                  className="w-full text-center border border-blue-700 text-blue-700 hover:bg-blue-50 py-3 rounded-xl font-bold text-sm transition"
                >
                  Ver Carrito
                </Link>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full flex items-center justify-center gap-1.5 bg-blue-700 hover:bg-blue-800 text-white py-3 rounded-xl font-bold text-sm transition shadow-md"
                >
                  Pagar <ArrowRight size={16} />
                </Link>
              </div>

              <button
                onClick={vaciarCarrito}
                className="w-full text-xs text-gray-500 hover:text-red-600 text-center py-1 transition"
              >
                Vaciar Carrito
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
