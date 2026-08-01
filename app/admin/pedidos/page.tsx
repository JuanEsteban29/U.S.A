"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { AdminPedidoCompleto } from "@/app/types/admin";
import {
  ShoppingBag,
  Search,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Eye,
  Printer,
  XCircle,
  Clock,
  Truck,
  DollarSign,
  Calendar,
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  CreditCard,
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";

export default function AdminPedidosPage() {
  const [pedidos, setPedidos] = useState<AdminPedidoCompleto[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Filtros & Buscador
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [paginaActual, setPaginaActual] = useState(1);
  const itemsPorPagina = 8;

  // Modales
  const [pedidoDetalle, setPedidoDetalle] = useState<AdminPedidoCompleto | null>(null);
  const [pedidoCancelar, setPedidoCancelar] = useState<AdminPedidoCompleto | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Cargar Pedidos y Detalle desde Supabase
  const fetchAllPedidos = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("pedidos")
        .select("*, detalle_pedidos(*, productos(*))")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (data) {
        const mapeados: AdminPedidoCompleto[] = data.map((p: any) => ({
          id: p.id,
          numero_orden: p.numero_orden || p.id,
          cliente_id: p.cliente_id,
          nombre_cliente: p.nombre_cliente || "Cliente",
          email: p.email || "",
          telefono: p.telefono,
          direccion: p.direccion,
          ciudad: p.ciudad,
          pais: p.pais || "Chile",
          codigo_postal: p.codigo_postal,
          referencia: p.referencia,
          subtotal: Number(p.subtotal || 0),
          impuestos: Number(p.impuestos || 0),
          envio: Number(p.envio || 0),
          total: Number(p.total || 0),
          estado: p.estado || "Pendiente",
          metodo_pago: p.metodo_pago || "Tarjeta",
          created_at: p.created_at || new Date().toISOString(),
          detalle_pedidos: p.detalle_pedidos || [],
        }));

        setPedidos(mapeados);
      }
    } catch (err) {
      console.error("Error al cargar pedidos en admin:", err);
      try {
        // Fallback resiliente si el join anidado con productos falla
        const { data: fbData } = await supabase
          .from("pedidos")
          .select("*, detalle_pedidos(*)")
          .order("created_at", { ascending: false });

        if (fbData) {
          const mapeadosFb: AdminPedidoCompleto[] = fbData.map((p: any) => ({
            id: p.id,
            numero_orden: p.numero_orden || p.id,
            cliente_id: p.cliente_id,
            nombre_cliente: p.nombre_cliente || "Cliente",
            email: p.email || "",
            telefono: p.telefono,
            direccion: p.direccion,
            ciudad: p.ciudad,
            pais: p.pais || "Chile",
            codigo_postal: p.codigo_postal,
            referencia: p.referencia,
            subtotal: Number(p.subtotal || 0),
            impuestos: Number(p.impuestos || 0),
            envio: Number(p.envio || 0),
            total: Number(p.total || 0),
            estado: p.estado || "Pendiente",
            metodo_pago: p.metodo_pago || "Tarjeta",
            notas_pedido: p.notas_pedido,
            created_at: p.created_at || new Date().toISOString(),
            detalle_pedidos: p.detalle_pedidos || [],
          }));
          setPedidos(mapeadosFb);
        }
      } catch (fbErr) {
        console.error("Error en fallback de pedidos:", fbErr);
        showToast("Error cargando pedidos desde Supabase");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllPedidos();
  }, []);

  const handleCambiarEstado = async (pedidoId: string, nuevoEstado: string) => {
    try {
      setUpdatingId(pedidoId);

      // 1. Intentar actualizar por id
      const { data: res1, error: err1 } = await supabase
        .from("pedidos")
        .update({ estado: nuevoEstado })
        .eq("id", pedidoId)
        .select();

      let actualizado = res1 && res1.length > 0;

      // 2. Si no actualizó filas, intentar por numero_orden
      if (!actualizado && !err1) {
        const { data: res2, error: err2 } = await supabase
          .from("pedidos")
          .update({ estado: nuevoEstado })
          .eq("numero_orden", pedidoId)
          .select();

        if (err2) throw err2;
        actualizado = res2 && res2.length > 0;
      }

      if (err1) throw err1;

      // Actualizar estado local
      setPedidos((prev) =>
        prev.map((p) =>
          p.id === pedidoId || p.numero_orden === pedidoId ? { ...p, estado: nuevoEstado } : p
        )
      );

      if (pedidoDetalle && (pedidoDetalle.id === pedidoId || pedidoDetalle.numero_orden === pedidoId)) {
        setPedidoDetalle((prev) => (prev ? { ...prev, estado: nuevoEstado } : null));
      }

      showToast(`¡Estado del pedido actualizado a "${nuevoEstado}"!`);
    } catch (err: any) {
      console.error("Error cambiando estado:", err);
      showToast(err?.message || "No se pudo actualizar el estado del pedido en Supabase");
    } finally {
      setUpdatingId(null);
    }
  };

  // Cambiar Estado del Pago (Persistencia en Supabase)
  const handleCambiarEstadoPago = async (pedidoId: string, nuevoEstadoPago: string) => {
    try {
      setUpdatingId(pedidoId);

      const { data: res1, error: err1 } = await supabase
        .from("pedidos")
        .update({ estado_pago: nuevoEstadoPago })
        .eq("id", pedidoId)
        .select();

      let actualizado = res1 && res1.length > 0;

      if (!actualizado && !err1) {
        const { data: res2, error: err2 } = await supabase
          .from("pedidos")
          .update({ estado_pago: nuevoEstadoPago })
          .eq("numero_orden", pedidoId)
          .select();

        if (err2) throw err2;
      }

      if (err1) throw err1;

      setPedidos((prev) =>
        prev.map((p) =>
          p.id === pedidoId || p.numero_orden === pedidoId ? { ...p, estado_pago: nuevoEstadoPago } : p
        )
      );

      if (pedidoDetalle && (pedidoDetalle.id === pedidoId || pedidoDetalle.numero_orden === pedidoId)) {
        setPedidoDetalle((prev) => (prev ? { ...prev, estado_pago: nuevoEstadoPago } : null));
      }

      showToast(`¡Estado del pago actualizado a "${nuevoEstadoPago}"!`);
    } catch (err: any) {
      console.error("Error cambiando estado del pago:", err);
      showToast("No se pudo actualizar el estado del pago en Supabase");
    } finally {
      setUpdatingId(null);
    }
  };

  // Confirmar Cancelación
  const handleConfirmarCancelar = async () => {
    if (!pedidoCancelar) return;
    await handleCambiarEstado(pedidoCancelar.id, "Cancelado");
    setPedidoCancelar(null);
  };

  // Estadísticas Calculadas en Vivo
  const statsCalculadas = useMemo(() => {
    const hoyStr = new Date().toISOString().split("T")[0];
    const mesActualStr = new Date().toISOString().slice(0, 7); // YYYY-MM

    let delDiaCount = 0;
    let delMesCount = 0;
    let ventasDia = 0;
    let ventasMes = 0;
    let pendientes = 0;
    let enviados = 0;
    let cancelados = 0;

    pedidos.forEach((p) => {
      const fechaStr = p.created_at.split("T")[0];
      const mesStr = p.created_at.slice(0, 7);

      if (fechaStr === hoyStr) {
        delDiaCount++;
        ventasDia += p.total;
      }

      if (mesStr === mesActualStr) {
        delMesCount++;
        ventasMes += p.total;
      }

      if (p.estado === "Pendiente") pendientes++;
      if (p.estado === "Enviado") enviados++;
      if (p.estado === "Cancelado") cancelados++;
    });

    return {
      delDiaCount,
      delMesCount,
      ventasDia,
      ventasMes,
      pendientes,
      enviados,
      cancelados,
    };
  }, [pedidos]);

  // Filtrado Multicriterio
  const pedidosFiltrados = useMemo(() => {
    let res = [...pedidos];

    // Buscador
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      res = res.filter(
        (p) =>
          p.numero_orden.toLowerCase().includes(q) ||
          p.nombre_cliente.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q) ||
          p.estado.toLowerCase().includes(q)
      );
    }

    // Filtro Estado
    if (filtroEstado !== "Todos") {
      res = res.filter((p) => p.estado === filtroEstado);
    }

    // Filtro Rango de Fechas
    if (fechaDesde) {
      res = res.filter((p) => p.created_at.split("T")[0] >= fechaDesde);
    }
    if (fechaHasta) {
      res = res.filter((p) => p.created_at.split("T")[0] <= fechaHasta);
    }

    return res;
  }, [pedidos, busqueda, filtroEstado, fechaDesde, fechaHasta]);

  // Paginación
  const totalPaginas = Math.ceil(pedidosFiltrados.length / itemsPorPagina) || 1;
  const pedidosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * itemsPorPagina;
    return pedidosFiltrados.slice(inicio, inicio + itemsPorPagina);
  }, [pedidosFiltrados, paginaActual]);

  const getBadgeEstado = (estado: string) => {
    switch (estado) {
      case "Entregado":
      case "Completado":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "Enviado":
      case "Procesando":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Pendiente":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "Cancelado":
        return "bg-rose-100 text-rose-800 border-rose-200";
      default:
        return "bg-slate-100 text-slate-800";
    }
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

      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <ShoppingBag className="text-blue-600" size={32} />
            Gestión de Pedidos ({pedidosFiltrados.length})
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Módulo transaccional de órdenes e inventario en tiempo real con Supabase.
          </p>
        </div>

        <button
          onClick={fetchAllPedidos}
          className="flex items-center justify-center gap-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-5 py-2.5 rounded-xl transition text-sm bg-white shadow-sm"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refrescar Pedidos
        </button>
      </div>

      {/* 7 Tarjetas de Estadísticas Requeridas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        <div className="bg-white rounded-3xl p-4 shadow-md border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Pedidos Hoy</span>
          <span className="text-2xl font-black text-slate-900">{statsCalculadas.delDiaCount}</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-md border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Ventas Hoy</span>
          <span className="text-xl font-black text-emerald-600">${statsCalculadas.ventasDia.toLocaleString("es-CL")}</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-md border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Pedidos Mes</span>
          <span className="text-2xl font-black text-slate-900">{statsCalculadas.delMesCount}</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-md border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Ventas Mes</span>
          <span className="text-xl font-black text-blue-600">${statsCalculadas.ventasMes.toLocaleString("es-CL")}</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-md border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">Pendientes</span>
          <span className="text-2xl font-black text-amber-600">{statsCalculadas.pendientes}</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-md border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">Enviados</span>
          <span className="text-2xl font-black text-blue-600">{statsCalculadas.enviados}</span>
        </div>

        <div className="bg-white rounded-3xl p-4 shadow-md border border-slate-100 space-y-1">
          <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block">Cancelados</span>
          <span className="text-2xl font-black text-rose-600">{statsCalculadas.cancelados}</span>
        </div>
      </div>

      {/* Buscador y Filtros Avanzados */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Buscador */}
          <div className="relative lg:col-span-2">
            <input
              type="text"
              placeholder="Buscar por código orden, cliente, email o estado..."
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setPaginaActual(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition"
            />
            <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
          </div>

          {/* Filtro por Estado */}
          <div>
            <select
              value={filtroEstado}
              onChange={(e) => {
                setFiltroEstado(e.target.value);
                setPaginaActual(1);
              }}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition cursor-pointer"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Procesando">Procesando</option>
              <option value="Enviado">Enviado</option>
              <option value="Entregado">Entregado</option>
              <option value="Cancelado">Cancelado</option>
            </select>
          </div>

          {/* Limpiar Filtros */}
          <div>
            <button
              onClick={() => {
                setBusqueda("");
                setFiltroEstado("Todos");
                setFechaDesde("");
                setFechaHasta("");
                setPaginaActual(1);
              }}
              className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm transition"
            >
              Limpiar Filtros
            </button>
          </div>
        </div>

        {/* Filtro por Rango de Fechas */}
        <div className="flex flex-col sm:flex-row items-center gap-4 pt-2 border-t border-slate-100 text-xs font-semibold text-slate-600">
          <span className="flex items-center gap-1.5 font-bold text-slate-700">
            <Filter size={14} /> Rango de Fechas:
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span>Desde:</span>
            <input
              type="date"
              value={fechaDesde}
              onChange={(e) => setFechaDesde(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-xs"
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span>Hasta:</span>
            <input
              type="date"
              value={fechaHasta}
              onChange={(e) => setFechaHasta(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg outline-none text-xs"
            />
          </div>
        </div>

        {/* Tabla de Pedidos */}
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-400 text-sm font-semibold">Cargando órdenes desde Supabase...</p>
          </div>
        ) : pedidosPaginados.length === 0 ? (
          <div className="py-16 text-center text-slate-500 space-y-2">
            <AlertCircle size={36} className="mx-auto text-slate-300" />
            <p className="font-bold text-base">No se encontraron pedidos con los filtros aplicados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Código Orden</th>
                  <th className="pb-3">Cliente</th>
                  <th className="pb-3">Fecha</th>
                  <th className="pb-3">Método Pago</th>
                  <th className="pb-3">Estado (Selector)</th>
                  <th className="pb-3 text-center">Ítems</th>
                  <th className="pb-3 text-right">Total</th>
                  <th className="pb-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {pedidosPaginados.map((ord) => {
                  const cantItems =
                    ord.detalle_pedidos?.reduce((acc, d) => acc + d.cantidad, 0) ||
                    ord.detalle_pedidos?.length ||
                    0;

                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/70 transition">
                      {/* Código Orden */}
                      <td className="py-4 font-black text-blue-700">
                        {ord.numero_orden}
                      </td>

                      {/* Cliente */}
                      <td className="py-4">
                        <div className="font-bold text-slate-900">{ord.nombre_cliente}</div>
                        <div className="text-xs text-slate-400">{ord.email}</div>
                      </td>

                      {/* Fecha */}
                      <td className="py-4 text-xs text-slate-500">
                        {new Date(ord.created_at).toLocaleDateString("es-CL", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>

                      {/* Método Pago */}
                      <td className="py-4 text-slate-600 capitalize">
                        {ord.metodo_pago?.replace("_", " ")}
                      </td>

                      {/* Selector de Estado Directo */}
                      <td className="py-4">
                        <select
                          value={ord.estado}
                          disabled={updatingId === ord.id}
                          onChange={(e) => handleCambiarEstado(ord.id, e.target.value as AdminPedidoCompleto["estado"])}
                          className={`text-xs font-bold px-3 py-1.5 rounded-xl border outline-none cursor-pointer transition ${getBadgeEstado(
                            ord.estado
                          )}`}
                        >
                          <option value="Pendiente">Pendiente</option>
                          <option value="Procesando">Procesando</option>
                          <option value="Enviado">Enviado</option>
                          <option value="Entregado">Entregado</option>
                          <option value="Cancelado">Cancelado</option>
                        </select>
                      </td>

                      {/* Cantidad Ítems */}
                      <td className="py-4 text-center">
                        <span className="inline-block bg-slate-100 text-slate-700 font-bold px-2.5 py-1 rounded-full text-xs">
                          {cantItems} un.
                        </span>
                      </td>

                      {/* Total */}
                      <td className="py-4 text-right font-black text-slate-900">
                        ${ord.total.toLocaleString("es-CL")}
                      </td>

                      {/* Acciones Rápida */}
                      <td className="py-4 text-right space-x-1">
                        <button
                          onClick={() => setPedidoDetalle(ord)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Ver detalle del pedido"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => window.print()}
                          className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                          title="Imprimir comprobante"
                        >
                          <Printer size={16} />
                        </button>
                        {ord.estado !== "Cancelado" && (
                          <button
                            onClick={() => setPedidoCancelar(ord)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Cancelar pedido"
                          >
                            <XCircle size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginación */}
        {totalPaginas > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
            <span>
              Página {paginaActual} de {totalPaginas}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={paginaActual === 1}
                onClick={() => setPaginaActual((prev) => Math.max(1, prev - 1))}
                className="p-2 border rounded-xl disabled:opacity-40 hover:bg-slate-50 transition"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                disabled={paginaActual === totalPaginas}
                onClick={() => setPaginaActual((prev) => Math.min(totalPaginas, prev + 1))}
                className="p-2 border rounded-xl disabled:opacity-40 hover:bg-slate-50 transition"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL DETALLE DEL PEDIDO */}
      {pedidoDetalle && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-6">
            {/* Encabezado Modal */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-black text-blue-600 uppercase tracking-wider">Detalle Completo</span>
                <h2 className="text-2xl font-black text-slate-900">{pedidoDetalle.numero_orden}</h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
                >
                  <Printer size={14} /> Imprimir Comprobante
                </button>
                <button onClick={() => setPedidoDetalle(null)} className="text-slate-400 hover:text-slate-700">
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Grid 2 Columnas: Cliente & Despacho */}
            <div className="grid md:grid-cols-2 gap-6 text-sm">
              {/* Información del Cliente */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 space-y-3">
                <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2 border-b border-slate-200 pb-2">
                  <User size={18} className="text-blue-600" /> Información del Cliente
                </h4>
                <p className="flex items-center gap-2 text-slate-700">
                  <User size={14} className="text-slate-400" />
                  <strong>Nombre:</strong> {pedidoDetalle.nombre_cliente}
                </p>
                <p className="flex items-center gap-2 text-slate-700">
                  <Mail size={14} className="text-slate-400" />
                  <strong>Email:</strong> {pedidoDetalle.email}
                </p>
                {pedidoDetalle.telefono && (
                  <p className="flex items-center gap-2 text-slate-700">
                    <Phone size={14} className="text-slate-400" />
                    <strong>Teléfono:</strong> {pedidoDetalle.telefono}
                  </p>
                )}
              </div>

              {/* Dirección de Envío */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/60 space-y-3">
                <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2 border-b border-slate-200 pb-2">
                  <MapPin size={18} className="text-blue-600" /> Dirección de Envío
                </h4>
                <p className="text-slate-700">
                  <strong>Dirección:</strong> {pedidoDetalle.direccion || "No especificada"}
                </p>
                <p className="text-slate-700">
                  <strong>Ciudad / País:</strong> {pedidoDetalle.ciudad || "Santiago"}, {pedidoDetalle.pais || "Chile"}
                </p>
                {pedidoDetalle.codigo_postal && (
                  <p className="text-slate-700">
                    <strong>Código Postal:</strong> {pedidoDetalle.codigo_postal}
                  </p>
                )}
                {pedidoDetalle.referencia && (
                  <div className="bg-white p-3 rounded-xl border border-slate-200 mt-2 text-xs text-slate-600 italic">
                    &quot;{pedidoDetalle.referencia}&quot;
                  </div>
                )}
              </div>
            </div>

            {/* Método de Pago y Selector de Estado */}
            <div className="bg-blue-50/60 p-5 rounded-2xl border border-blue-200 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm">
              <div className="flex items-center gap-3">
                <CreditCard size={24} className="text-blue-600" />
                <div>
                  <span className="text-xs text-slate-400 font-bold uppercase block">Método de Pago</span>
                  <span className="font-extrabold text-slate-900 capitalize">
                    {pedidoDetalle.metodo_pago === "ach_transfer"
                      ? "ACH / Wire Transfer"
                      : pedidoDetalle.metodo_pago === "zelle"
                      ? "Zelle"
                      : pedidoDetalle.metodo_pago === "pago_contra_entrega"
                      ? "Pago Contra Entrega"
                      : pedidoDetalle.metodo_pago === "whatsapp"
                      ? "Contactar por WhatsApp"
                      : pedidoDetalle.metodo_pago === "telefono"
                      ? "Contactar por Teléfono"
                      : pedidoDetalle.metodo_pago}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Estado del Pedido</span>
                  <select
                    value={pedidoDetalle.estado}
                    onChange={(e) => handleCambiarEstado(pedidoDetalle.id, e.target.value)}
                    className={`text-xs font-bold px-3 py-2 rounded-xl border outline-none cursor-pointer transition ${getBadgeEstado(
                      pedidoDetalle.estado
                    )}`}
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="Pendiente de Pago">Pendiente de Pago</option>
                    <option value="Pago Confirmado">Pago Confirmado</option>
                    <option value="Preparando Pedido">Preparando Pedido</option>
                    <option value="Enviado">Enviado</option>
                    <option value="Entregado">Entregado</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Estado del Pago</span>
                  <select
                    value={pedidoDetalle.estado_pago || "Pendiente de Pago"}
                    onChange={(e) => handleCambiarEstadoPago(pedidoDetalle.id, e.target.value)}
                    className="text-xs font-bold px-3 py-2 rounded-xl border outline-none cursor-pointer bg-white text-slate-800 border-slate-300 transition"
                  >
                    <option value="Pendiente de Pago">Pendiente de Pago</option>
                    <option value="Pago Confirmado">Pago Confirmado</option>
                    <option value="Cancelado">Cancelado</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Detalles de Transacción de Stripe */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3 text-xs text-slate-700">
              <h4 className="font-extrabold text-slate-900 text-sm flex items-center gap-2 border-b border-slate-200 pb-2">
                <CreditCard size={16} className="text-blue-600" /> Detalle Financiero y Pasarela de Pago
              </h4>
              <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <span className="text-slate-400 font-bold block uppercase">Estado del Pago:</span>
                  <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-black mt-1 ${
                    pedidoDetalle.estado_pago === "Pagado"
                      ? "bg-green-100 text-green-800"
                      : pedidoDetalle.estado_pago === "Fallido"
                      ? "bg-red-100 text-red-800"
                      : "bg-amber-100 text-amber-800"
                  }`}>
                    {pedidoDetalle.estado_pago || "Pendiente de Pago"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block uppercase">Método:</span>
                  <span className="font-bold text-slate-900 mt-1 block">
                    {pedidoDetalle.metodo_pago === "stripe" || pedidoDetalle.metodo_pago === "tarjeta"
                      ? "Stripe (Tarjeta)"
                      : pedidoDetalle.metodo_pago}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block uppercase">ID Transacción Stripe:</span>
                  <span className="font-mono text-slate-800 font-bold mt-1 block truncate">
                    {pedidoDetalle.stripe_payment_intent_id || pedidoDetalle.stripe_session_id || "Sin ID de Stripe"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block uppercase">Fecha de Pago:</span>
                  <span className="font-bold text-slate-900 mt-1 block">
                    {pedidoDetalle.fecha_pago
                      ? new Date(pedidoDetalle.fecha_pago).toLocaleString("es-CL")
                      : "Pendiente"}
                  </span>
                </div>
              </div>
            </div>

            {/* Tabla de Productos Comprados */}
            <div className="space-y-3">
              <h4 className="font-extrabold text-slate-900 text-base">Productos Comprados</h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden max-h-60 overflow-y-auto">
                {pedidoDetalle.detalle_pedidos && pedidoDetalle.detalle_pedidos.length > 0 ? (
                  pedidoDetalle.detalle_pedidos.map((det) => (
                    <div key={det.id || det.nombre_producto} className="p-4 bg-white flex items-center justify-between gap-4 text-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center font-bold text-blue-600 border border-slate-200 shrink-0">
                          {det.cantidad}x
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{det.nombre_producto}</p>
                          <p className="text-xs text-slate-400">
                            Precio un.: ${Number(det.precio_unitario).toLocaleString("es-CL")}
                          </p>
                        </div>
                      </div>
                      <span className="font-black text-blue-700">
                        ${Number(det.subtotal).toLocaleString("es-CL")}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="p-4 text-xs text-slate-400 italic">No hay ítems registrados en el detalle.</p>
                )}
              </div>
            </div>

            {/* Totales */}
            <div className="bg-slate-900 text-white p-6 rounded-2xl space-y-2 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Subtotal</span>
                <span>${pedidoDetalle.subtotal.toLocaleString("es-CL")}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Envío</span>
                <span className="text-emerald-400 font-bold">GRATIS</span>
              </div>
              <div className="border-t border-slate-800 pt-3 flex justify-between items-baseline text-xl font-black">
                <span>Total Pedido</span>
                <span className="text-emerald-400">${pedidoDetalle.total.toLocaleString("es-CL")}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMACIÓN CANCELAR PEDIDO */}
      {pedidoCancelar && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6 text-center">
            <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto">
              <XCircle size={36} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">¿Cancelar pedido?</h3>
              <p className="text-slate-500 text-sm mt-2">
                Esta acción marcará el pedido <strong className="text-slate-900">&quot;{pedidoCancelar.numero_orden}&quot;</strong> como <strong className="text-rose-600">Cancelado</strong> en Supabase.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setPedidoCancelar(null)}
                className="flex-1 py-3 rounded-xl font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition text-sm"
              >
                Volver
              </button>
              <button
                onClick={handleConfirmarCancelar}
                className="flex-1 py-3 rounded-xl font-bold bg-rose-600 hover:bg-rose-700 text-white transition text-sm shadow-md"
              >
                Sí, Cancelar Pedido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
