"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { AdminCustomerFull } from "@/app/types/admin";
import {
  Users,
  Search,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Eye,
  Power,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  UserPlus,
  UserCheck,
  UserX,
} from "lucide-react";

export default function AdminClientesPage() {
  const [clientes, setClientes] = useState<AdminCustomerFull[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Buscador, Ordenamiento y Paginación
  const [busqueda, setBusqueda] = useState("");
  const [orden, setOrden] = useState<"recientes" | "antiguos" | "gasto_desc" | "gasto_asc">("recientes");
  const [paginaActual, setPaginaActual] = useState(1);
  const itemsPorPagina = 8;

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Cargar Clientes y sus Pedidos desde Supabase
  const fetchClientes = async () => {
    try {
      setLoading(true);
      const { data: clientesData, error: clientesError } = await supabase
        .from("clientes")
        .select("*, pedidos(*)")
        .order("created_at", { ascending: false });

      if (clientesError) throw clientesError;

      if (clientesData) {
        const mapeados: AdminCustomerFull[] = clientesData.map((c: any) => {
          const listaPedidos = c.pedidos || [];
          const totalOrdenes = listaPedidos.length;
          const totalGastado = listaPedidos.reduce((acc: number, p: any) => acc + Number(p.total || 0), 0);
          const promedioCompra = totalOrdenes > 0 ? totalGastado / totalOrdenes : 0;

          // Última compra o fecha de registro
          let ultimaCompra = "Sin compras";
          if (totalOrdenes > 0) {
            const masReciente = [...listaPedidos].sort(
              (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
            )[0];
            ultimaCompra = new Date(masReciente.created_at).toLocaleDateString("es-CL");
          }

          return {
            id: c.id,
            nombre: c.nombre_completo || c.email?.split("@")[0] || "Cliente",
            email: c.email || "",
            telefono: c.telefono || "No especificado",
            direccion: c.direccion || "No especificada",
            ciudad: c.ciudad || "Santiago",
            pais: c.pais || "Chile",
            codigo_postal: c.codigo_postal || "7500000",
            estado: c.estado === "Inactivo" ? "Inactivo" : "Activo",
            created_at: c.created_at || new Date().toISOString(),
            fechaRegistro: new Date(c.created_at || Date.now()).toLocaleDateString("es-CL"),
            totalOrdenes,
            totalGastado,
            promedioCompra,
            ultimaCompra,
            pedidos: listaPedidos,
          };
        });

        setClientes(mapeados);
      }
    } catch (err) {
      console.error("Error al cargar clientes de Supabase:", err);
      showToast("Error al cargar el directorio de clientes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  // Alternar Estado Activo / Inactivo en Supabase
  const handleToggleEstado = async (cliente: AdminCustomerFull) => {
    const nuevoEstado = cliente.estado === "Inactivo" ? "Activo" : "Inactivo";
    try {
      const { error } = await supabase
        .from("clientes")
        .update({ estado: nuevoEstado })
        .eq("id", cliente.id);

      if (error) throw error;

      setClientes((prev) =>
        prev.map((c) => (c.id === cliente.id ? { ...c, estado: nuevoEstado } : c))
      );

      showToast(`Cliente ${nuevoEstado === "Activo" ? "activado" : "desactivado"}`);
    } catch (err) {
      console.error("Error al actualizar estado del cliente:", err);
      showToast("No se pudo modificar el estado del cliente");
    }
  };

  // Reportes y Estadísticas del Módulo
  const statsModulo = useMemo(() => {
    const total = clientes.length;
    const activos = clientes.filter((c) => c.estado === "Activo").length;
    const inactivos = clientes.filter((c) => c.estado === "Inactivo").length;

    // Clientes nuevos este mes
    const mesActualStr = new Date().toISOString().slice(0, 7);
    const nuevosEsteMes = clientes.filter((c) => c.created_at?.startsWith(mesActualStr)).length;

    // Cliente con más compras (Top Cliente)
    const topCliente = [...clientes].sort((a, b) => b.totalGastado - a.totalGastado)[0] || null;

    return {
      total,
      activos,
      inactivos,
      nuevosEsteMes,
      topCliente,
    };
  }, [clientes]);

  // Filtrado y Ordenamiento
  const clientesFiltrados = useMemo(() => {
    let res = [...clientes];

    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      res = res.filter(
        (c) => c.nombre.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
      );
    }

    if (orden === "recientes") {
      res.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
    } else if (orden === "antiguos") {
      res.sort((a, b) => new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime());
    } else if (orden === "gasto_desc") {
      res.sort((a, b) => b.totalGastado - a.totalGastado);
    } else if (orden === "gasto_asc") {
      res.sort((a, b) => a.totalGastado - b.totalGastado);
    }

    return res;
  }, [clientes, busqueda, orden]);

  // Paginación
  const totalPaginas = Math.ceil(clientesFiltrados.length / itemsPorPagina) || 1;
  const clientesPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * itemsPorPagina;
    return clientesFiltrados.slice(inicio, inicio + itemsPorPagina);
  }, [clientesFiltrados, paginaActual]);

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
            <Users className="text-blue-600" size={32} />
            Directorio de Clientes ({clientesFiltrados.length})
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Gestión completa de compradores registrados en Supabase.
          </p>
        </div>

        <button
          onClick={fetchClientes}
          className="flex items-center justify-center gap-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-5 py-2.5 rounded-xl transition text-sm bg-white shadow-sm"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refrescar Clientes
        </button>
      </div>

      {/* 4 Tarjetas de Estadísticas Requeridas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Top Cliente */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Top Ventas</span>
            <span className="text-lg font-black text-slate-900 mt-1 block truncate max-w-[140px]" title={statsModulo.topCliente?.nombre || "N/A"}>
              {statsModulo.topCliente ? statsModulo.topCliente.nombre : "Sin compras"}
            </span>
            <span className="text-xs text-blue-600 font-bold">
              ${statsModulo.topCliente ? statsModulo.topCliente.totalGastado.toLocaleString("es-CL") : 0} gastados
            </span>
          </div>
          <div className="p-3.5 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100">
            <TrendingUp size={24} />
          </div>
        </div>

        {/* Nuevos Este Mes */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Nuevos Este Mes</span>
            <span className="text-3xl font-black text-slate-900 mt-1 block">{statsModulo.nuevosEsteMes}</span>
            <span className="text-xs text-purple-600 font-bold">Registrados este mes</span>
          </div>
          <div className="p-3.5 bg-purple-50 text-purple-600 rounded-2xl border border-purple-100">
            <UserPlus size={24} />
          </div>
        </div>

        {/* Clientes Activos */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Clientes Activos</span>
            <span className="text-3xl font-black text-emerald-600 mt-1 block">{statsModulo.activos}</span>
            <span className="text-xs text-emerald-600 font-bold">Habilitados</span>
          </div>
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
            <UserCheck size={24} />
          </div>
        </div>

        {/* Clientes Inactivos */}
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Clientes Inactivos</span>
            <span className="text-3xl font-black text-slate-500 mt-1 block">{statsModulo.inactivos}</span>
            <span className="text-xs text-slate-500 font-bold">Deshabilitados</span>
          </div>
          <div className="p-3.5 bg-slate-100 text-slate-500 rounded-2xl border border-slate-200">
            <UserX size={24} />
          </div>
        </div>
      </div>

      {/* Buscador, Filtros y Tabla */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Buscador por Nombre o Correo */}
          <div className="relative sm:col-span-2">
            <input
              type="text"
              placeholder="Buscar cliente por nombre o correo electrónico..."
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setPaginaActual(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition"
            />
            <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
          </div>

          {/* Ordenar por Fecha o Total Gastado */}
          <div className="sm:col-span-2">
            <select
              value={orden}
              onChange={(e) => setOrden(e.target.value as any)}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition cursor-pointer"
            >
              <option value="recientes">Registro: Más recientes primero</option>
              <option value="antiguos">Registro: Más antiguos primero</option>
              <option value="gasto_desc">Total Gastado: Mayor a Menor</option>
              <option value="gasto_asc">Total Gastado: Menor a Mayor</option>
            </select>
          </div>
        </div>

        {/* Tabla de Clientes */}
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-400 text-sm font-semibold">Cargando directorio desde Supabase...</p>
          </div>
        ) : clientesPaginados.length === 0 ? (
          <div className="py-16 text-center text-slate-500 space-y-2">
            <AlertCircle size={36} className="mx-auto text-slate-300" />
            <p className="font-bold text-base">No se encontraron clientes.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Cliente</th>
                  <th className="pb-3">Correo Electrónico</th>
                  <th className="pb-3">Registro</th>
                  <th className="pb-3">Última Compra</th>
                  <th className="pb-3 text-center">Pedidos</th>
                  <th className="pb-3 text-right">Total Gastado</th>
                  <th className="pb-3">Estado</th>
                  <th className="pb-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {clientesPaginados.map((cli) => (
                  <tr key={cli.id} className="hover:bg-slate-50/70 transition">
                    {/* Nombre e Inicial */}
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 text-blue-700 font-black rounded-2xl flex items-center justify-center text-base shrink-0">
                          {cli.nombre.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{cli.nombre}</div>
                          <div className="text-xs text-slate-400">{cli.ciudad}</div>
                        </div>
                      </div>
                    </td>

                    {/* Email */}
                    <td className="py-4 text-slate-600 font-semibold">{cli.email}</td>

                    {/* Fecha Registro */}
                    <td className="py-4 text-xs text-slate-500">{cli.fechaRegistro}</td>

                    {/* Último Acceso / Última Compra */}
                    <td className="py-4 text-xs text-slate-500">{cli.ultimaCompra}</td>

                    {/* Cantidad de Pedidos */}
                    <td className="py-4 text-center">
                      <span className="inline-block bg-slate-100 text-slate-700 font-extrabold px-3 py-1 rounded-full text-xs">
                        {cli.totalOrdenes} órdenes
                      </span>
                    </td>

                    {/* Total Gastado */}
                    <td className="py-4 text-right font-black text-blue-700">
                      ${cli.totalGastado.toLocaleString("es-CL")}
                    </td>

                    {/* Estado */}
                    <td className="py-4">
                      <span
                        className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${
                          cli.estado === "Inactivo"
                            ? "bg-slate-100 text-slate-600 border-slate-200"
                            : "bg-emerald-100 text-emerald-800 border-emerald-200"
                        }`}
                      >
                        {cli.estado}
                      </span>
                    </td>

                    {/* Acciones */}
                    <td className="py-4 text-right space-x-1">
                      <Link
                        href={`/admin/clientes/${encodeURIComponent(cli.id)}`}
                        className="inline-block p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Ver detalle e historial de compras"
                      >
                        <Eye size={16} />
                      </Link>

                      <button
                        onClick={() => handleToggleEstado(cli)}
                        className={`p-2 rounded-lg transition ${
                          cli.estado === "Inactivo"
                            ? "text-emerald-600 hover:bg-emerald-50"
                            : "text-amber-500 hover:bg-amber-50"
                        }`}
                        title={cli.estado === "Inactivo" ? "Activar cliente" : "Desactivar cliente"}
                      >
                        <Power size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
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
    </div>
  );
}
