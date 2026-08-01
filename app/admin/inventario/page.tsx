import Image from "next/image";
import { getAdminProducts } from "@/app/lib/adminData";
import { Boxes, AlertTriangle, RefreshCcw } from "lucide-react";

export default async function AdminInventarioPage() {
  const productos = await getAdminProducts();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <Boxes className="text-blue-600" size={32} />
          Control de Inventario
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Seguimiento de existencias y reabastecimiento de bodega.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-md border border-slate-100 space-y-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <th className="pb-3">Producto</th>
                <th className="pb-3">Categoría</th>
                <th className="pb-3">Stock Actual</th>
                <th className="pb-3">Estado Alerta</th>
                <th className="pb-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {productos.map((prod) => (
                <tr key={prod.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 bg-slate-100 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                        <Image src={prod.imagen} alt={prod.nombre} fill className="object-cover" />
                      </div>
                      <span className="font-bold text-slate-900">{prod.nombre}</span>
                    </div>
                  </td>
                  <td className="py-3.5 text-slate-600">{prod.categoria}</td>
                  <td className="py-3.5 font-extrabold text-slate-900">{prod.stock} unidades</td>
                  <td className="py-3.5">
                    {prod.stock <= 5 ? (
                      <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-200">
                        <AlertTriangle size={12} /> Stock Crítico
                      </span>
                    ) : (
                      <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200">
                        Normal
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 text-right">
                    <button className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-3 py-1.5 rounded-lg text-xs transition inline-flex items-center gap-1">
                      <RefreshCcw size={12} /> Reponer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
