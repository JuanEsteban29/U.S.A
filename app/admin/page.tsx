"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import StatCard from "@/app/components/admin/StatCard";
import SalesChart from "@/app/components/admin/SalesChart";
import RecentOrdersTable from "@/app/components/admin/RecentOrdersTable";
import LowStockTable from "@/app/components/admin/LowStockTable";
import {
  LayoutDashboard,
  RefreshCw,
  AlertTriangle,
  Clock,
  Flame,
  CheckCircle2,
  Package,
  ShoppingBag,
  Users,
  DollarSign,
  Tags,
  CheckCircle,
  Truck,
  XCircle,
  TrendingUp,
} from "lucide-react";
import { AdminStat } from "@/app/types/admin";

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [productos, setProductos] = useState<any[]>([]);
  const [clientes, setClientes] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [pedidosRes, productosRes, clientesRes, categoriasRes] = await Promise.all([
        supabase.from("pedidos").select("*, detalle_pedidos(*)").order("created_at", { ascending: false }),
        supabase.from("productos").select("*"),
        supabase.from("clientes").select("*"),
        supabase.from("categorias").select("*"),
      ]);

      if (pedidosRes.data) setPedidos(pedidosRes.data);
      if (productosRes.data) setProductos(productosRes.data);
      if (clientesRes.data) setClientes(clientesRes.data);
      if (categoriasRes.data) setCategorias(categoriasRes.data);
    } catch (e) {
      console.error("Error al cargar datos del Dashboard:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // 13 Tarjetas de Métricas Calculadas en Tiempo Real desde Supabase
  const metrics13 = useMemo(() => {
    const hoyStr = new Date().toISOString().split("T")[0];
    const mesActualStr = new Date().toISOString().slice(0, 7);
    const anioActualStr = new Date().getFullYear().toString();

    let ventasHoy = 0;
    let ventasMes = 0;
    let ventasAnio = 0;
    let totalIngresos = 0;

    let pendientes = 0;
    let enviados = 0;
    let entregados = 0;
    let cancelados = 0;

    pedidos.forEach((p) => {
      const monto = Number(p.total || 0);
      totalIngresos += monto;

      const fechaStr = p.created_at?.split("T")[0] || "";
      const mesStr = p.created_at?.slice(0, 7) || "";
      const anioStr = p.created_at?.slice(0, 4) || "";

      if (fechaStr === hoyStr) ventasHoy += monto;
      if (mesStr === mesActualStr) ventasMes += monto;
      if (anioStr === anioActualStr) ventasAnio += monto;

      const st = p.estado || "Pendiente";
      if (st === "Pendiente") pendientes++;
      if (st === "Enviado") enviados++;
      if (st === "Entregado" || st === "Completado") entregados++;
      if (st === "Cancelado") cancelados++;
    });

    const prodsActivos = productos.filter((p) => p.estado !== "Inactivo").length;
    const prodsSinStock = productos.filter((p) => Number(p.stock || 0) <= 0).length;

    return {
      ventasHoy,
      ventasMes,
      ventasAnio,
      totalIngresos,
      totalPedidos: pedidos.length,
      pendientes,
      enviados,
      entregados,
      cancelados,
      clientesRegistrados: clientes.length,
      productosActivos: prodsActivos,
      productosSinStock: prodsSinStock,
      totalCategorias: categorias.length,
    };
  }, [pedidos, productos, clientes, categorias]);

  // Alertas Inteligentes
  const alertasInteligentes = useMemo(() => {
    const sinStock = productos.filter((p) => Number(p.stock || 0) <= 0);
    const bajoStock = productos.filter((p) => Number(p.stock || 0) > 0 && Number(p.stock || 0) <= 5);

    // Pedidos pendientes con más de 2 días de antigüedad
    const haceDosDias = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
    const pendientesAntiguos = pedidos.filter(
      (p) => p.estado === "Pendiente" && p.created_at < haceDosDias
    );

    return {
      sinStockCount: sinStock.length,
      bajoStockCount: bajoStock.length,
      pendientesAntiguosCount: pendientesAntiguos.length,
    };
  }, [productos, pedidos]);

  const statsFormateadas: AdminStat[] = [
    {
      id: "stat-1",
      label: "Ventas Hoy",
      value: `$${metrics13.ventasHoy.toLocaleString("es-CL")}`,
      change: "Hoy",
      isPositive: true,
      iconName: "dollar",
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-600",
    },
    {
      id: "stat-2",
      label: "Ventas del Mes",
      value: `$${metrics13.ventasMes.toLocaleString("es-CL")}`,
      change: "Mes actual",
      isPositive: true,
      iconName: "dollar",
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
    },
    {
      id: "stat-3",
      label: "Total Ingresos",
      value: `$${metrics13.totalIngresos.toLocaleString("es-CL")}`,
      change: "Acumulado",
      isPositive: true,
      iconName: "dollar",
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
    },
    {
      id: "stat-4",
      label: "Total Pedidos",
      value: `${metrics13.totalPedidos}`,
      change: "Órdenes",
      isPositive: true,
      iconName: "shopping-bag",
      bgColor: "bg-amber-50",
      textColor: "text-amber-600",
    },
    {
      id: "stat-5",
      label: "Clientes Registrados",
      value: `${metrics13.clientesRegistrados}`,
      change: "Usuarios",
      isPositive: true,
      iconName: "users",
      bgColor: "bg-indigo-50",
      textColor: "text-indigo-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Encabezado del Dashboard */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <LayoutDashboard className="text-blue-600" size={32} />
            Dashboard General
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Centro de mando en tiempo real con datos en vivo de Supabase.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="flex items-center justify-center gap-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-5 py-2.5 rounded-xl transition text-sm bg-white shadow-sm"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refrescar Dashboard
        </button>
      </div>

      {/* Banners de Alertas Inteligentes */}
      {(alertasInteligentes.sinStockCount > 0 ||
        alertasInteligentes.bajoStockCount > 0 ||
        alertasInteligentes.pendientesAntiguosCount > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {alertasInteligentes.sinStockCount > 0 && (
            <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-center gap-3 text-rose-800">
              <AlertTriangle className="text-rose-600 shrink-0" size={24} />
              <div>
                <h4 className="font-extrabold text-sm">Alerta: {alertasInteligentes.sinStockCount} Productos Sin Stock</h4>
                <p className="text-xs text-rose-600">Requieren reabastecimiento urgente.</p>
              </div>
            </div>
          )}

          {alertasInteligentes.bajoStockCount > 0 && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-center gap-3 text-amber-800">
              <AlertTriangle className="text-amber-600 shrink-0" size={24} />
              <div>
                <h4 className="font-extrabold text-sm">Alerta: {alertasInteligentes.bajoStockCount} Productos con Stock Bajo</h4>
                <p className="text-xs text-amber-600">5 o menos unidades en inventario.</p>
              </div>
            </div>
          )}

          {alertasInteligentes.pendientesAntiguosCount > 0 && (
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-2xl flex items-center gap-3 text-blue-800">
              <Clock className="text-blue-600 shrink-0" size={24} />
              <div>
                <h4 className="font-extrabold text-sm">Alerta: {alertasInteligentes.pendientesAntiguosCount} Pedidos Pendientes antiguos</h4>
                <p className="text-xs text-blue-600">Pendientes por atender hace más de 48 horas.</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Grid de 13 Tarjetas de Métricas Requeridas */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Ventas Hoy</span>
          <span className="text-xl font-black text-emerald-600">${metrics13.ventasHoy.toLocaleString("es-CL")}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Ventas Mes</span>
          <span className="text-xl font-black text-blue-600">${metrics13.ventasMes.toLocaleString("es-CL")}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Ventas Año</span>
          <span className="text-xl font-black text-purple-600">${metrics13.ventasAnio.toLocaleString("es-CL")}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Ingresos</span>
          <span className="text-xl font-black text-slate-900">${metrics13.totalIngresos.toLocaleString("es-CL")}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">Pedidos Pendientes</span>
          <span className="text-2xl font-black text-amber-600">{metrics13.pendientes}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">Pedidos Enviados</span>
          <span className="text-2xl font-black text-blue-600">{metrics13.enviados}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">Pedidos Entregados</span>
          <span className="text-2xl font-black text-emerald-600">{metrics13.entregados}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block">Pedidos Cancelados</span>
          <span className="text-2xl font-black text-rose-600">{metrics13.cancelados}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Clientes Registrados</span>
          <span className="text-2xl font-black text-slate-900">{metrics13.clientesRegistrados}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Productos Activos</span>
          <span className="text-2xl font-black text-slate-900">{metrics13.productosActivos}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block">Productos Sin Stock</span>
          <span className="text-2xl font-black text-rose-600">{metrics13.productosSinStock}</span>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Categorías</span>
          <span className="text-2xl font-black text-slate-900">{metrics13.totalCategorias}</span>
        </div>
      </div>

      {/* Gráficos y Tablas Principales */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <SalesChart pedidos={pedidos} />
          <RecentOrdersTable ordenes={pedidos.slice(0, 5)} />
        </div>

        <div className="space-y-8">
          <LowStockTable productos={productos.filter((p) => Number(p.stock || 0) <= 5)} />
        </div>
      </div>
    </div>
  );
}
