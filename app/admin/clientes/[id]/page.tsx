"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { AdminCustomerFull } from "@/app/types/admin";
import {
  Users,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CheckCircle2,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  CreditCard,
  Eye,
  Power,
  ChevronRight,
  User,
} from "lucide-react";

export default function DetalleClienteAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const clienteId = resolvedParams.id;

  const [cliente, setCliente] = useState<AdminCustomerFull | null>(null);
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  useEffect(() => {
    async function fetchDetalleCliente() {
      try {
        setLoading(true);
        // Obtener cliente y sus pedidos desde Supabase
        const { data: cliData, error: cliError } = await supabase
          .from("clientes")
          .select("*")
          .eq("id", clienteId)
          .single();

        if (cliError || !cliData) {
          console.error("Error al obtener cliente:", cliError);
          setLoading(false);
          return;
        }

        // Consultar pedidos vinculados por cliente_id o por email
        const { data: pedData } = await supabase
          .from("pedidos")
          .select("*, detalle_pedidos(*)")
          .or(`cliente_id.eq.${cliData.id},email.eq.${cliData.email}`)
          .order("created_at", { ascending: false });

        const listaPedidos = pedData || [];
        const totalOrdenes = listaPedidos.length;
        const totalGastado = listaPedidos.reduce((acc: number, p: any) => acc + Number(p.total || 0), 0);
        const promedioCompra = totalOrdenes > 0 ? totalGastado / totalOrdenes : 0;

        let ultimaCompra = "Sin compras";
        if (totalOrdenes > 0) {
          ultimaCompra = new Date(listaPedidos[0].created_at).toLocaleDateString("es-CL", {
            year: "numeric",
            month: "long",
            day: "numeric",
          });
        }

        const fullClient: AdminCustomerFull = {
          id: cliData.id,
          nombre: cliData.nombre_completo || cliData.email?.split("@")[0] || "Cliente",
          email: cliData.email || "",
          telefono: cliData.telefono || "No especificado",
          direccion: cliData.direccion || "No especificada",
          ciudad: cliData.ciudad || "Santiago",
          pais: cliData.pais || "Chile",
          codigo_postal: cliData.codigo_postal || "7500000",
          estado: cliData.estado === "Inactivo" ? "Inactivo" : "Activo",
          created_at: cliData.created_at || new Date().toISOString(),
          fechaRegistro: new Date(cliData.created_at || Date.now()).toLocaleDateString("es-CL", {
            year: "numeric",
            month: "long",
            day: "numeric",
          }),
          totalOrdenes,
          totalGastado,
          promedioCompra,
          ultimaCompra,
        };

        setCliente(fullClient);
        setPedidos(listaPedidos);
      } catch (err) {
        console.error("Error inesperado al cargar cliente:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchDetalleCliente();
  }, [clienteId]);

  const handleToggleEstado = async () => {
    if (!cliente) return;
    const nuevoEstado = cliente.estado === "Inactivo" ? "Activo" : "Inactivo";
    try {
      const { error } = await supabase
        .from("clientes")
        .update({ estado: nuevoEstado })
        .eq("id", cliente.id);

      if (error) throw error;

      setCliente({ ...cliente, estado: nuevoEstado });
      showToast(`Estado del cliente cambiado a "${nuevoEstado}"`);
    } catch (e) {
      console.error("Error cambiando estado cliente:", e);
      showToast("No se pudo cambiar el estado");
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-400 text-sm font-semibold">Cargando perfil del cliente...</p>
      </div>
    );
  }

  if (!cliente) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center shadow-md border border-slate-100 max-w-lg mx-auto my-12 space-y-4">
        <Users size={48} className="mx-auto text-slate-300" />
        <h2 className="text-2xl font-extrabold text-slate-900">Cliente no encontrado</h2>
        <p className="text-slate-500 text-sm">No pudimos localizar la información del usuario solicitado.</p>
        <Link
          href="/admin/clientes"
          className="inline-block bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl text-sm hover:bg-blue-700 transition"
        >
          Volver a Clientes
        </Link>
      </div>
    );
  }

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

      {/* Botón Volver */}
      <div>
        <Link
          href="/admin/clientes"
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-blue-600 transition"
        >
          <ArrowLeft size={18} /> Volver a Directorio de Clientes
        </Link>
      </div>

      {/* Encabezado del Perfil */}
      <div className="bg-white rounded-3xl p-8 shadow-md border border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-600 text-white font-black text-2xl rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 shrink-0">
            {cliente.nombre.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black text-slate-900">{cliente.nombre}</h1>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full border ${
                  cliente.estado === "Inactivo"
                    ? "bg-slate-100 text-slate-600 border-slate-200"
                    : "bg-emerald-100 text-emerald-800 border-emerald-200"
                }`}
              >
                {cliente.estado}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">ID: {cliente.id} • Registrado el {cliente.fechaRegistro}</p>
          </div>
        </div>

        <button
          onClick={handleToggleEstado}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition shadow-sm border ${
            cliente.estado === "Inactivo"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
              : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
          }`}
        >
          <Power size={16} />
          {cliente.estado === "Inactivo" ? "Activar Cliente" : "Desactivar Cliente"}
        </button>
      </div>

      {/* 4 Tarjetas de Estadísticas Financieras del Cliente */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-1">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Comprado</span>
          <span className="text-2xl font-black text-emerald-600">${cliente.totalGastado.toLocaleString("es-CL")}</span>
          <span className="text-xs text-slate-400 font-semibold block">Gasto acumulado</span>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-1">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Número de Pedidos</span>
          <span className="text-2xl font-black text-blue-600">{cliente.totalOrdenes} órdenes</span>
          <span className="text-xs text-slate-400 font-semibold block">Transacciones realizadas</span>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-1">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Promedio por Compra</span>
          <span className="text-2xl font-black text-purple-600">${Math.round(cliente.promedioCompra).toLocaleString("es-CL")}</span>
          <span className="text-xs text-slate-400 font-semibold block">Ticket promedio</span>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-1">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Última Compra</span>
          <span className="text-lg font-black text-slate-900 truncate block" title={cliente.ultimaCompra}>
            {cliente.ultimaCompra}
          </span>
          <span className="text-xs text-slate-400 font-semibold block">Fecha de último pedido</span>
        </div>
      </div>

      {/* Información Personal de Ficha */}
      <div className="bg-white rounded-3xl p-8 shadow-md border border-slate-100 space-y-6">
        <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
          <User className="text-blue-600" size={20} /> Ficha de Información Personal
        </h3>

        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 text-sm text-slate-700">
          <div>
            <span className="text-xs text-slate-400 font-bold uppercase block">Correo Electrónico</span>
            <span className="font-extrabold text-slate-900 flex items-center gap-1.5 mt-0.5">
              <Mail size={14} className="text-slate-400" /> {cliente.email}
            </span>
          </div>

          <div>
            <span className="text-xs text-slate-400 font-bold uppercase block">Teléfono de Contacto</span>
            <span className="font-extrabold text-slate-900 flex items-center gap-1.5 mt-0.5">
              <Phone size={14} className="text-slate-400" /> {cliente.telefono}
            </span>
          </div>

          <div>
            <span className="text-xs text-slate-400 font-bold uppercase block">Ciudad / País</span>
            <span className="font-extrabold text-slate-900 flex items-center gap-1.5 mt-0.5">
              <MapPin size={14} className="text-slate-400" /> {cliente.ciudad}, {cliente.pais}
            </span>
          </div>

          <div className="sm:col-span-2">
            <span className="text-xs text-slate-400 font-bold uppercase block">Dirección de Despacho</span>
            <span className="font-bold text-slate-900 block mt-0.5">{cliente.direccion}</span>
          </div>

          <div>
            <span className="text-xs text-slate-400 font-bold uppercase block">Código Postal</span>
            <span className="font-bold text-slate-900 block mt-0.5">{cliente.codigo_postal}</span>
          </div>
        </div>
      </div>

      {/* Historial de Compras */}
      <div className="bg-white rounded-3xl p-8 shadow-md border border-slate-100 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShoppingBag className="text-blue-600" size={20} /> Historial de Compras ({pedidos.length})
          </h3>
        </div>

        {pedidos.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            Este cliente aún no registra compras finalizadas en Supabase.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Número de Orden</th>
                  <th className="pb-3">Fecha</th>
                  <th className="pb-3">Estado</th>
                  <th className="pb-3 text-center">Cantidad Productos</th>
                  <th className="pb-3 text-right">Total</th>
                  <th className="pb-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {pedidos.map((ord) => {
                  const cantProds =
                    ord.detalle_pedidos?.reduce((acc: number, d: any) => acc + d.cantidad, 0) ||
                    ord.detalle_pedidos?.length ||
                    0;

                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-4 font-black text-blue-700">{ord.numero_orden || ord.id}</td>
                      <td className="py-4 text-xs text-slate-500">
                        {new Date(ord.created_at).toLocaleDateString("es-CL", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-4">
                        <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${getBadgeEstado(ord.estado)}`}>
                          {ord.estado || "Pendiente"}
                        </span>
                      </td>
                      <td className="py-4 text-center font-bold text-slate-700">{cantProds} un.</td>
                      <td className="py-4 text-right font-black text-slate-900">
                        ${Number(ord.total || 0).toLocaleString("es-CL")}
                      </td>
                      <td className="py-4 text-right">
                        <Link
                          href={`/admin/pedidos`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 transition bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200"
                        >
                          Ver en Pedidos <ChevronRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
