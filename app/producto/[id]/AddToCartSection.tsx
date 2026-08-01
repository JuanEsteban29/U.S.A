"use client";

import { useState } from "react";
import { useCart } from "@/app/context/CartContext";
import { ShoppingCart, Plus, Minus, Check, Zap } from "lucide-react";
import { useRouter } from "next/navigation";

type AddToCartSectionProps = {
  producto: {
    id: number;
    nombre: string;
    precio: number;
    imagen: string;
  };
};

export default function AddToCartSection({ producto }: AddToCartSectionProps) {
  const [cantidad, setCantidad] = useState(1);
  const [added, setAdded] = useState(false);
  const { agregarAlCarrito, openCart } = useCart();
  const router = useRouter();

  const handleAddToCart = () => {
    agregarAlCarrito(
      {
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen: producto.imagen,
      },
      cantidad
    );

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    agregarAlCarrito(
      {
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        imagen: producto.imagen,
      },
      cantidad
    );
    router.push("/carrito");
  };

  return (
    <div className="mt-8 space-y-6">
      {/* Selector de Cantidad */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Cantidad:
        </label>
        <div className="inline-flex items-center border-2 border-gray-200 rounded-xl bg-white p-1">
          <button
            onClick={() => setCantidad((prev) => Math.max(1, prev - 1))}
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-700 transition"
            aria-label="Disminuir cantidad"
          >
            <Minus size={18} />
          </button>
          <span className="w-12 text-center font-bold text-lg text-gray-900">
            {cantidad}
          </span>
          <button
            onClick={() => setCantidad((prev) => prev + 1)}
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-700 transition"
            aria-label="Aumentar cantidad"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>

      {/* Botones de Acción */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={handleAddToCart}
          className={`flex-1 flex items-center justify-center gap-2 py-4 px-8 rounded-xl font-bold transition duration-200 shadow-md ${
            added
              ? "bg-green-600 text-white"
              : "bg-blue-700 hover:bg-blue-800 text-white"
          }`}
        >
          {added ? (
            <>
              <Check size={22} />
              ¡Agregado!
            </>
          ) : (
            <>
              <ShoppingCart size={22} />
              Agregar al Carrito
            </>
          )}
        </button>

        <button
          onClick={handleBuyNow}
          className="flex-1 flex items-center justify-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-black py-4 px-8 rounded-xl font-bold transition shadow-md"
        >
          <Zap size={22} />
          Comprar Ahora
        </button>
      </div>
    </div>
  );
}
