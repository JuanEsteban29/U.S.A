"use client";

import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  ShoppingBag,
  Download,
  Calendar,
  FileSpreadsheet,
  FileText,
  Printer,
  Filter,
  Users,
  Package,
  Tags,
  CheckCircle2,
} from "lucide-react";

export default function AdminReportesPage() {
  const [loading, setLoading] = useState(true);
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [detalles, setDetalles] = useState<any[]>([]);
  const [productos, setProductos] = useState<any[]>([]);
  const [clientes, setClientes] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);

  // Filtros
  const [filtroPeriodo, setFiltroPeriodo] = useState<"hoy" | "semana" | "mes" | "anio" | "personalizado">("mes");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const fetchDatosReporte = async () => {
    try {
      setLoading(true);
      const [pedidosRes, detallesRes, productosRes, clientesRes, categoriasRes] = await Promise.all([
        supabase.from("pedidos").select("*, detalle_pedidos(*)").order("created_at", { ascending: false }),
        supabase.from("detalle_pedidos").select("*, productos(*)"),
        supabase.from("productos").select("*"),
        supabase.from("clientes").select("*, pedidos(*)"),
        supabase.from("categorias").select("*"),
      ]);

      if (pedidosRes.data) setPedidos(pedidosRes.data);
      if (detallesRes.data) setDetalles(detallesRes.data);
      if (productosRes.data) setProductos(productosRes.data);
      if (clientesRes.data) setClientes(clientesRes.data);
      if (categoriasRes.data) setCategorias(categoriasRes.data);
    } catch (e) {
      console.error("Error al cargar datos para reportes:", e);
      showToast("Error al cargar los datos desde Supabase");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatosReporte();
  }, []);

  // Filtrar Pedidos según período seleccionado
  const pedidosFiltrados = useMemo(() => {
    let res = [...pedidos];
    const ahora = new Date();

    if (filtroPeriodo === "hoy") {
      const hoyStr = ahora.toISOString().split("T")[0];
      res = res.filter((p) => p.created_at?.startsWith(hoyStr));
    } else if (filtroPeriodo === "semana") {
      const haceSieteDias = new Date(ahora.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      res = res.filter((p) => (p.created_at || "") >= haceSieteDias);
    } else if (filtroPeriodo === "mes") {
      const mesActualStr = ahora.toISOString().slice(0, 7);
      res = res.filter((p) => p.created_at?.startsWith(mesActualStr));
    } else if (filtroPeriodo === "anio") {
      const anioActualStr = ahora.getFullYear().toString();
      res = res.filter((p) => p.created_at?.startsWith(anioActualStr));
    } else if (filtroPeriodo === "personalizado") {
      if (fechaDesde) res = res.filter((p) => (p.created_at?.split("T")[0] || "") >= fechaDesde);
      if (fechaHasta) res = res.filter((p) => (p.created_at?.split("T")[0] || "") <= fechaHasta);
    }

    return res;
  }, [pedidos, filtroPeriodo, fechaDesde, fechaHasta]);

  // Reporte 1: Productos Más Vendidos
  const rankingProductosMasVendidos = useMemo(() => {
    const mapProds: Record<string, { nombre: string; cantidad: number; total: number }> = {};

    pedidosFiltrados.forEach((p) => {
      (p.detalle_pedidos || []).forEach((d: any) => {
        const nombre = d.nombre_producto || "Producto";
        if (!mapProds[nombre]) {
          mapProds[nombre] = { nombre, cantidad: 0, total: 0 };
        }
        mapProds[nombre].cantidad += Number(d.cantidad || 0);
        mapProds[nombre].total += Number(d.subtotal || 0);
      });
    });

    return Object.values(mapProds).sort((a, b) => b.cantidad - a.cantidad);
  }, [pedidosFiltrados]);

  // Reporte 2: Productos Menos Vendidos (Menor rotación)
  const rankingProductosMenosVendidos = useMemo(() => {
    return [...rankingProductosMasVendidos].reverse();
  }, [rankingProductosMasVendidos]);

  // Reporte 3 & 4: Clientes con mayor gasto y más pedidos
  const rankingClientesGasto = useMemo(() => {
    const mapCli: Record<string, { nombre: string; email: string; ordenes: number; total: number }> = {};

    clientes.forEach((c) => {
      const peds = c.pedidos || [];
      const totalGasto = peds.reduce((acc: number, p: any) => acc + Number(p.total || 0), 0);
      mapCli[c.id] = {
        nombre: c.nombre_completo || c.email?.split("@")[0] || "Cliente",
        email: c.email || "",
        ordenes: peds.length,
        total: totalGasto,
      };
    });

    return Object.values(mapCli).sort((a, b) => b.total - a.total);
  }, [clientes]);

  const rankingClientesPedidos = useMemo(() => {
    return [...rankingClientesGasto].sort((a, b) => b.ordenes - a.ordenes);
  }, [rankingClientesGasto]);

  // Reporte 5: Categorías Más Vendidas
  const rankingCategorias = useMemo(() => {
    const mapCat: Record<string, { nombre: string; cantidad: number; total: number }> = {};

    productos.forEach((p) => {
      const catName = p.categoria || "Sin categoría";
      if (!mapCat[catName]) {
        mapCat[catName] = { nombre: catName, cantidad: 0, total: 0 };
      }
    });

    pedidosFiltrados.forEach((p) => {
      (p.detalle_pedidos || []).forEach((d: any) => {
        const prodMatch = productos.find((pr) => pr.nombre === d.nombre_producto);
        const catName = prodMatch?.categoria || "General";
        if (!mapCat[catName]) {
          mapCat[catName] = { nombre: catName, cantidad: 0, total: 0 };
        }
        mapCat[catName].cantidad += Number(d.cantidad || 0);
        mapCat[catName].total += Number(d.subtotal || 0);
      });
    });

    return Object.values(mapCat).sort((a, b) => b.total - a.total);
  }, [pedidosFiltrados, productos]);

  // Reporte 6: Ventas por Rango de Fechas (Diario)
  const ventasPorRangoFechas = useMemo(() => {
    const mapFechas: Record<string, { fecha: string; ordenes: number; total: number }> = {};

    pedidosFiltrados.forEach((p) => {
      const fechaStr = p.created_at?.split("T")[0] || "Desconocida";
      if (!mapFechas[fechaStr]) {
        mapFechas[fechaStr] = { fecha: fechaStr, ordenes: 0, total: 0 };
      }
      mapFechas[fechaStr].ordenes += 1;
      mapFechas[fechaStr].total += Number(p.total || 0);
    });

    return Object.values(mapFechas).sort((a, b) => b.fecha.localeCompare(a.fecha));
  }, [pedidosFiltrados]);

  // Reporte 7: Pedidos por Estado
  const pedidosPorEstado = useMemo(() => {
    const mapEst: Record<string, number> = {
      Pendiente: 0,
      Procesando: 0,
      Enviado: 0,
      Entregado: 0,
      Cancelado: 0,
    };

    pedidosFiltrados.forEach((p) => {
      const st = p.estado || "Pendiente";
      mapEst[st] = (mapEst[st] || 0) + 1;
    });

    const totalCount = pedidosFiltrados.length || 1;
    return Object.entries(mapEst).map(([estado, cantidad]) => ({
      estado,
      cantidad,
      porcentaje: Math.round((cantidad / totalCount) * 100),
    }));
  }, [pedidosFiltrados]);

  // Métricas Clave
  const totalVentasPeriodo = useMemo(
    () => pedidosFiltrados.reduce((acc, p) => acc + Number(p.total || 0), 0),
    [pedidosFiltrados]
  );
  const promedioPedidoPeriodo = useMemo(
    () => (pedidosFiltrados.length > 0 ? totalVentasPeriodo / pedidosFiltrados.length : 0),
    [pedidosFiltrados, totalVentasPeriodo]
  );

  // EXPORTAR A CSV
  const exportarCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
    csvContent += "REPORTE DE VENTAS LUXORA GLOBAL IMPORT\n\n";

    csvContent += "PRODUCTOS MAS VENDIDOS\n";
    csvContent += "Posicion,Producto,Unidades Vendidas,Ingresos Generados\n";
    rankingProductosMasVendidos.forEach((p, idx) => {
      csvContent += `${idx + 1},"${p.nombre}",${p.cantidad},${p.total}\n`;
    });

    csvContent += "\nCLIENTES TOP COMPRAS\n";
    csvContent += "Cliente,Email,Ordenes,Total Gastado\n";
    rankingClientesGasto.forEach((c) => {
      csvContent += `"${c.nombre}","${c.email}",${c.ordenes},${c.total}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `reporte_ventas_luxora_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Reporte exportado a CSV exitosamente");
  };

  // EXPORTAR A EXCEL (.XLSX BOM TABULAR)
  const exportarExcel = () => {
    let content = "\uFEFF"; // UTF-8 BOM
    content += "REPORTE COMERCIAL LUXORA ONLINE\t\t\t\n";
    content += `Fecha de Generacion:\t${new Date().toLocaleDateString("es-CL")}\t\t\n\n`;

    content += "RANKING PRODUCTOS MAS VENDIDOS\t\t\t\n";
    content += "Posicion\tProducto\tUnidades Vendidas\tIngresos ($ CLP)\n";
    rankingProductosMasVendidos.forEach((p, idx) => {
      content += `${idx + 1}\t${p.nombre}\t${p.cantidad}\t${p.total}\n`;
    });

    content += "\nTOP CLIENTES POR GASTO\t\t\t\n";
    content += "Cliente\tEmail\tOrdenes Realizadas\tTotal Gastado ($ CLP)\n";
    rankingClientesGasto.forEach((c) => {
      content += `${c.nombre}\t${c.email}\t${c.ordenes}\t${c.total}\n`;
    });

    const blob = new Blob([content], { type: "application/vnd.ms-excel;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `reporte_ejecutivo_luxora_${new Date().toISOString().split("T")[0]}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Reporte exportado a Excel exitosamente");
  };

  return (
    <div className="space-y-8">
      {/* Toast Notificación */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white font-bold text-sm px-6 py-3.5 rounded-2xl shadow-2xl z-50 flex items-center gap-3 animate-fade-in border border-slate-700">
          <CheckCircle2 size={18} className="text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Encabezado y Opciones de Exportación Multi-formato */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <BarChart3 className="text-blue-600" size={32} />
            Reportes e Informes Avanzados
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Análisis de rendimiento comercial en tiempo real con Supabase.
          </p>
        </div>

        {/* Botones de Exportación Requeridos: CSV, Excel, PDF */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={exportarCSV}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 font-bold px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-sm transition text-xs"
            title="Exportar a CSV"
          >
            <FileText size={16} className="text-emerald-600" /> CSV
          </button>

          <button
            onClick={exportarExcel}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 font-bold px-3.5 py-2.5 rounded-xl border border-slate-200 shadow-sm transition text-xs"
            title="Exportar a Excel"
          >
            <FileSpreadsheet size={16} className="text-blue-600" /> Excel (.xlsx)
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-md transition text-xs"
            title="Imprimir o Guardar PDF"
          >
            <Printer size={16} /> PDF / Imprimir
          </button>
        </div>
      </div>

      {/* Filtros de Rango Requeridos: Hoy, Semana, Mes, Año, Personalizado */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs font-bold text-slate-700 flex items-center gap-2">
            <Filter size={16} className="text-blue-600" /> Filtrar Período de Análisis:
          </span>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setFiltroPeriodo("hoy")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                filtroPeriodo === "hoy"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Hoy
            </button>
            <button
              onClick={() => setFiltroPeriodo("semana")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                filtroPeriodo === "semana"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Esta semana
            </button>
            <button
              onClick={() => setFiltroPeriodo("mes")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                filtroPeriodo === "mes"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Este mes
            </button>
            <button
              onClick={() => setFiltroPeriodo("anio")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                filtroPeriodo === "anio"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Este año
            </button>
            <button
              onClick={() => setFiltroPeriodo("personalizado")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                filtroPeriodo === "personalizado"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Personalizado
            </button>
          </div>
        </div>

        {/* Entradas de Rango Personalizado */}
        {filtroPeriodo === "personalizado" && (
          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-100 text-xs font-semibold text-slate-600">
            <div className="flex items-center gap-2">
              <span>Desde:</span>
              <input
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-xs"
              />
            </div>
            <div className="flex items-center gap-2">
              <span>Hasta:</span>
              <input
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-xs"
              />
            </div>
          </div>
        )}
      </div>

      {/* Tarjetas de Métricas del Período */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Ventas del Período</span>
            <DollarSign size={20} className="text-emerald-600" />
          </div>
          <p className="text-3xl font-black text-slate-900">${totalVentasPeriodo.toLocaleString("es-CL")}</p>
          <p className="text-xs text-emerald-600 font-bold flex items-center gap-1">
            <TrendingUp size={14} /> 100% Datos reales de Supabase
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total de Pedidos</span>
            <ShoppingBag size={20} className="text-blue-600" />
          </div>
          <p className="text-3xl font-black text-slate-900">{pedidosFiltrados.length}</p>
          <p className="text-xs text-blue-600 font-bold">Órdenes en el período</p>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Ticket Promedio</span>
            <Calendar size={20} className="text-purple-600" />
          </div>
          <p className="text-3xl font-black text-slate-900">${Math.round(promedioPedidoPeriodo).toLocaleString("es-CL")}</p>
          <p className="text-xs text-purple-600 font-bold">Promedio por orden</p>
        </div>
      </div>

      {/* Grid 2 Columnas de Reportes */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Reporte 1: Productos Más Vendidos */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Package size={20} className="text-blue-600" /> 🏆 Productos Más Vendidos
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-bold text-slate-400 uppercase">
                  <th className="pb-2">#</th>
                  <th className="pb-2">Producto</th>
                  <th className="pb-2 text-center">Unidades</th>
                  <th className="pb-2 text-right">Ingresos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {rankingProductosMasVendidos.slice(0, 5).map((p, idx) => (
                  <tr key={p.nombre} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 font-bold text-blue-600">#{idx + 1}</td>
                    <td className="py-2.5 font-bold text-slate-900">{p.nombre}</td>
                    <td className="py-2.5 text-center font-bold text-slate-700">{p.cantidad} un.</td>
                    <td className="py-2.5 text-right font-black text-slate-900">
                      ${p.total.toLocaleString("es-CL")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reporte 2: Productos Menos Vendidos */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Package size={20} className="text-amber-600" /> ⚠️ Productos Con Menor Rotación
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-bold text-slate-400 uppercase">
                  <th className="pb-2">#</th>
                  <th className="pb-2">Producto</th>
                  <th className="pb-2 text-center">Unidades</th>
                  <th className="pb-2 text-right">Ingresos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {rankingProductosMenosVendidos.slice(0, 5).map((p, idx) => (
                  <tr key={p.nombre} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 font-bold text-amber-600">#{idx + 1}</td>
                    <td className="py-2.5 font-bold text-slate-900">{p.nombre}</td>
                    <td className="py-2.5 text-center font-bold text-slate-700">{p.cantidad} un.</td>
                    <td className="py-2.5 text-right font-black text-slate-900">
                      ${p.total.toLocaleString("es-CL")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reporte 3: Clientes con Mayor Gasto */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Users size={20} className="text-emerald-600" /> 👑 Clientes con Mayor Gasto
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-bold text-slate-400 uppercase">
                  <th className="pb-2">Cliente</th>
                  <th className="pb-2">Email</th>
                  <th className="pb-2 text-center">Pedidos</th>
                  <th className="pb-2 text-right">Total Gastado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {rankingClientesGasto.slice(0, 5).map((c) => (
                  <tr key={c.email} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 font-bold text-slate-900">{c.nombre}</td>
                    <td className="py-2.5 text-slate-500">{c.email}</td>
                    <td className="py-2.5 text-center font-bold text-slate-700">{c.ordenes}</td>
                    <td className="py-2.5 text-right font-black text-emerald-600">
                      ${c.total.toLocaleString("es-CL")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Reporte 5: Categorías Más Vendidas */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Tags size={20} className="text-purple-600" /> 🗂️ Categorías Más Vendidas
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-bold text-slate-400 uppercase">
                  <th className="pb-2">Categoría</th>
                  <th className="pb-2 text-center">Unidades</th>
                  <th className="pb-2 text-right">Total Generado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {rankingCategorias.map((cat) => (
                  <tr key={cat.nombre} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 font-bold text-slate-900">{cat.nombre}</td>
                    <td className="py-2.5 text-center font-bold text-slate-700">{cat.cantidad} un.</td>
                    <td className="py-2.5 text-right font-black text-purple-700">
                      ${cat.total.toLocaleString("es-CL")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
