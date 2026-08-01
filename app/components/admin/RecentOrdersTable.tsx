"use client";

import Link from "next/link";
import { AdminOrder } from "@/app/types/admin";
import { ArrowUpRight, ShoppingBag } from "lucide-react";

export default function RecentOrdersTable({ ordenes }: { ordenes: AdminOrder[] }) {
  const getBadgeEstado = (estado: string) => {
    switch (estado) {
      case "Completado":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Procesando":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Pendiente":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "Cancelado":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  return (
    <div className="bg-white rounded-3xl p-8 shadow-md border border-slate-100 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <ShoppingBag size={22} className="text-blue-600" />
            Últimos Pedidos
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Órdenes más recientes registradas en la plataforma
          </p>
        </div>

        <Link
          href="/admin/pedidos"
          className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-lg transition"
        >
          Ver Todos <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <th className="pb-3">N° Orden</th>
              <th className="pb-3">Cliente</th>
              <th className="pb-3">Fecha</th>
              <th className="pb-3">Estado</th>
              <th className="pb-3 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {ordenes.slice(0, 5).map((orden) => (
              <tr key={orden.id} className="hover:bg-slate-50/70 transition">
                <td className="py-3.5 font-bold text-blue-700">{orden.id}</td>
                <td className="py-3.5">
                  <div className="font-semibold text-slate-900">{orden.cliente}</div>
                  <div className="text-xs text-slate-400">{orden.email}</div>
                </td>
                <td className="py-3.5 text-xs text-slate-500">{orden.fecha}</td>
                <td className="py-3.5">
                  <span
                    className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${getBadgeEstado(
                      orden.estado
                    )}`}
                  >
                    {orden.estado}
                  </span>
                </td>
                <td className="py-3.5 text-right font-extrabold text-slate-900">
                  ${orden.total.toLocaleString("es-CL")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
