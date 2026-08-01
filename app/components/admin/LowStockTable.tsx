"use client";

import Link from "next/link";
import Image from "next/image";
import { AdminProduct } from "@/app/types/admin";
import { AlertTriangle, ArrowUpRight, Plus } from "lucide-react";

export default function LowStockTable({ productos }: { productos: AdminProduct[] }) {
  return (
    <div className="bg-white rounded-3xl p-8 shadow-md border border-slate-100 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <AlertTriangle size={22} className="text-amber-500" />
            Alertas de Inventario
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Productos con stock crítico ($\le 5$ unidades)
          </p>
        </div>

        <Link
          href="/admin/inventario"
          className="text-xs font-bold text-amber-700 hover:text-amber-800 flex items-center gap-1 bg-amber-50 px-3 py-1.5 rounded-lg transition"
        >
          Gestionar Stock <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="space-y-3">
        {productos.map((producto) => (
          <div
            key={producto.id}
            className="flex items-center justify-between p-3 bg-amber-50/50 rounded-2xl border border-amber-200/60 transition hover:bg-amber-50"
          >
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 bg-white rounded-xl overflow-hidden shrink-0 border border-slate-200">
                <Image src={producto.imagen} alt={producto.nombre} fill className="object-cover" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm line-clamp-1">
                  {producto.nombre}
                </h4>
                <p className="text-xs text-slate-500">{producto.categoria}</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="inline-block bg-amber-500 text-white font-black text-xs px-2.5 py-1 rounded-full">
                  {producto.stock} en stock
                </span>
                <p className="text-xs font-bold text-slate-900 mt-1">
                  ${producto.precio.toLocaleString("es-CL")}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
