"use client";

import { useState, useMemo } from "react";
import { TrendingUp, BarChart2, PieChart } from "lucide-react";

type SalesChartProps = {
  pedidos?: any[];
};

export default function SalesChart({ pedidos = [] }: SalesChartProps) {
  const [vista, setVista] = useState<"mensual" | "diaria" | "estados">("mensual");

  // Agrupar ventas por Mes
  const datosMensuales = useMemo(() => {
    const mapMeses: Record<string, { label: string; ventas: number; ordenes: number }> = {};

    pedidos.forEach((p) => {
      if (!p.created_at) return;
      const fecha = new Date(p.created_at);
      const key = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
      const label = fecha.toLocaleDateString("es-CL", { month: "short" }).toUpperCase();

      if (!mapMeses[key]) {
        mapMeses[key] = { label, ventas: 0, ordenes: 0 };
      }
      mapMeses[key].ventas += Number(p.total || 0);
      mapMeses[key].ordenes += 1;
    });

    const items = Object.values(mapMeses);
    if (items.length === 0) {
      return [
        { label: "ENE", ventas: 0, ordenes: 0 },
        { label: "FEB", ventas: 0, ordenes: 0 },
        { label: "MAR", ventas: 0, ordenes: 0 },
        { label: "ABR", ventas: 0, ordenes: 0 },
      ];
    }
    return items.slice(-7); // últimos 7 meses
  }, [pedidos]);

  // Agrupar ventas por Día (últimos 7 días con ventas)
  const datosDiarios = useMemo(() => {
    const mapDias: Record<string, { label: string; ventas: number; ordenes: number }> = {};

    pedidos.forEach((p) => {
      if (!p.created_at) return;
      const fechaStr = p.created_at.split("T")[0];
      const label = new Date(p.created_at).toLocaleDateString("es-CL", { weekday: "short", day: "2-digit" });

      if (!mapDias[fechaStr]) {
        mapDias[fechaStr] = { label, ventas: 0, ordenes: 0 };
      }
      mapDias[fechaStr].ventas += Number(p.total || 0);
      mapDias[fechaStr].ordenes += 1;
    });

    const items = Object.values(mapDias);
    if (items.length === 0) {
      return [{ label: "Hoy", ventas: 0, ordenes: 0 }];
    }
    return items.slice(-7);
  }, [pedidos]);

  // Distribución por Estados
  const datosEstados = useMemo(() => {
    const estados: Record<string, number> = {
      Pendiente: 0,
      Procesando: 0,
      Enviado: 0,
      Entregado: 0,
      Cancelado: 0,
    };

    pedidos.forEach((p) => {
      const st = p.estado || "Pendiente";
      if (estados[st] !== undefined) {
        estados[st] += 1;
      } else {
        estados[st] = 1;
      }
    });

    const total = pedidos.length || 1;
    return Object.entries(estados).map(([nombre, cantidad]) => ({
      nombre,
      cantidad,
      porcentaje: Math.round((cantidad / total) * 100),
    }));
  }, [pedidos]);

  const datosActuales = vista === "mensual" ? datosMensuales : datosDiarios;
  const maxVentas = Math.max(...datosActuales.map((d) => d.ventas)) || 1;

  return (
    <div className="bg-white rounded-3xl p-8 shadow-md border border-slate-100 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <TrendingUp size={22} className="text-blue-600" />
            Análisis de Rendimiento Comercial
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Visualización interactiva calculada con datos en tiempo real de Supabase.
          </p>
        </div>

        {/* Pestañas de Vista */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setVista("mensual")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
              vista === "mensual" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <BarChart2 size={14} /> Mensual
          </button>
          <button
            onClick={() => setVista("diaria")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
              vista === "diaria" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <BarChart2 size={14} /> Diario
          </button>
          <button
            onClick={() => setVista("estados")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
              vista === "estados" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
            }`}
          >
            <PieChart size={14} /> Estados
          </button>
        </div>
      </div>

      {vista === "estados" ? (
        /* Vista Distribución por Estados */
        <div className="py-4 space-y-4">
          {datosEstados.map((st) => (
            <div key={st.nombre} className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      st.nombre === "Entregado"
                        ? "bg-emerald-500"
                        : st.nombre === "Enviado"
                        ? "bg-blue-500"
                        : st.nombre === "Pendiente"
                        ? "bg-amber-500"
                        : st.nombre === "Cancelado"
                        ? "bg-rose-500"
                        : "bg-slate-400"
                    }`}
                  />
                  {st.nombre}
                </span>
                <span>
                  {st.cantidad} pedidos ({st.porcentaje}%)
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5">
                <div
                  style={{ width: `${st.porcentaje}%` }}
                  className={`h-full rounded-full transition-all duration-500 ${
                    st.nombre === "Entregado"
                      ? "bg-emerald-500"
                      : st.nombre === "Enviado"
                      ? "bg-blue-500"
                      : st.nombre === "Pendiente"
                      ? "bg-amber-500"
                      : st.nombre === "Cancelado"
                      ? "bg-rose-500"
                      : "bg-slate-400"
                  }`}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Vista de Barras (Mensual / Diario) */
        <div className="h-64 flex items-end justify-between gap-3 pt-6 px-2">
          {datosActuales.map((item, idx) => {
            const alturaPorcentaje = Math.max(8, Math.round((item.ventas / maxVentas) * 100));

            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group relative">
                {/* Tooltip en Hover */}
                <div className="absolute -top-12 bg-slate-900 text-white text-[11px] font-bold px-2.5 py-1.5 rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition duration-200 pointer-events-none whitespace-nowrap z-20">
                  ${item.ventas.toLocaleString("es-CL")} ({item.ordenes} órdenes)
                </div>

                {/* Barra */}
                <div className="w-full bg-slate-100 rounded-2xl overflow-hidden h-48 flex items-end p-1">
                  <div
                    style={{ height: `${alturaPorcentaje}%` }}
                    className="w-full bg-gradient-to-t from-blue-700 to-blue-500 group-hover:from-blue-600 group-hover:to-blue-400 rounded-xl transition-all duration-500 shadow-sm"
                  />
                </div>

                {/* Etiqueta */}
                <span className="text-xs font-bold text-slate-500 group-hover:text-blue-700 transition capitalize">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
