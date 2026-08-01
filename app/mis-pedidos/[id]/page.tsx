"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/app/components/Navbar";
import { useAuth } from "@/app/context/AuthContext";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft,
  ShoppingBag,
  CheckCircle2,
  MapPin,
  CreditCard,
  Calendar,
  FileText,
  User,
  Phone,
  Mail,
  Truck,
} from "lucide-react";

export default function DetallePedidoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const orderIdentifier = resolvedParams.id;

  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [pedido, setPedido] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }

    async function fetchDetallePedido() {
      if (!user) return;
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("pedidos")
          .select("*, detalle_pedidos(*, productos(*))")
          .eq("numero_orden", orderIdentifier)
          .single();

        if (!error && data) {
          setPedido(data);
        } else {
          console.error("Error al obtener detalle del pedido:", error);
        }
      } catch (e) {
        console.error("Error inesperado en fetchDetallePedido:", e);
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      fetchDetallePedido();
    }
  }, [user, authLoading, router, orderIdentifier]);

  if (authLoading || loading) {
    return (
      <>
        <Navbar />
        <main className="max-w-4xl mx-auto px-6 py-16 text-center text-gray-500 flex-1">
          Cargando detalle del pedido...
        </main>
      </>
    );
  }

  if (!pedido) {
    return (
      <>
        <Navbar />
        <main className="max-w-4xl mx-auto px-6 py-20 text-center flex-1">
          <div className="bg-white rounded-3xl p-12 shadow-lg border border-gray-100 max-w-lg mx-auto space-y-6">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto">
              <ShoppingBag size={40} />
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900">
              Pedido no encontrado
            </h2>
            <p className="text-gray-500">
              No pudimos encontrar la información del pedido solicitado.
            </p>
            <Link
              href="/mis-pedidos"
              className="inline-block bg-blue-700 hover:bg-blue-800 text-white font-bold px-8 py-4 rounded-xl transition shadow"
            >
              Volver a Mis Pedidos
            </Link>
          </div>
        </main>
      </>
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
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <>
      <Navbar />

      <main className="max-w-4xl mx-auto px-6 py-12 flex-1 w-full space-y-8">
        <div className="flex items-center gap-4">
          <Link
            href="/mis-pedidos"
            className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-blue-700 transition"
          >
            <ArrowLeft size={18} /> Volver a Mis Pedidos
          </Link>
        </div>

        {/* Header Detalle Pedido */}
        <div className="bg-white rounded-3xl p-8 shadow-md border border-gray-100 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <span className="text-xs font-extrabold text-blue-700 uppercase tracking-widest">
              Detalle del Pedido
            </span>
            <h1 className="text-3xl font-black text-gray-900 mt-0.5">
              {pedido.numero_orden}
            </h1>
            <p className="text-xs text-gray-400 mt-1 flex items-center gap-1.5">
              <Calendar size={14} />{" "}
              Realizado el{" "}
              {new Date(pedido.created_at).toLocaleDateString("es-CL", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-sm font-bold px-4 py-2 rounded-full border self-start sm:self-auto ${getBadgeEstado(
              pedido.estado
            )}`}
          >
            <CheckCircle2 size={16} /> {pedido.estado || "Pendiente"}
          </span>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Información del Cliente y Envío */}
          <div className="bg-white rounded-3xl p-8 shadow-md border border-gray-100 space-y-6">
            <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
              <User className="text-blue-700" size={20} /> Datos de Cliente y Despacho
            </h3>

            <div className="space-y-3 text-sm text-gray-700">
              <p className="flex items-center gap-2">
                <User size={16} className="text-gray-400" />
                <strong className="text-gray-900">Cliente:</strong>{" "}
                {pedido.nombre_cliente || user?.email || "Cliente"}
              </p>
              <p className="flex items-center gap-2">
                <Mail size={16} className="text-gray-400" />
                <strong className="text-gray-900">Email:</strong> {pedido.email || user?.email || "No especificado"}
              </p>
              {pedido.telefono && (
                <p className="flex items-center gap-2">
                  <Phone size={16} className="text-gray-400" />
                  <strong className="text-gray-900">Teléfono:</strong> {pedido.telefono}
                </p>
              )}
            </div>

            <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2 pt-2">
              <MapPin className="text-blue-700" size={20} /> Dirección de Envío
            </h3>

            <div className="space-y-2 text-sm text-gray-700">
              <p>
                <strong className="text-gray-900">Dirección:</strong> {pedido.direccion || "No especificada"}
              </p>
              <p>
                <strong className="text-gray-900">Ciudad:</strong> {pedido.ciudad || "Santiago"}
              </p>
              <p>
                <strong className="text-gray-900">País:</strong> {pedido.pais || "Chile"}
              </p>
              {pedido.referencia && (
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 mt-2">
                  <p className="font-bold text-gray-800 text-xs flex items-center gap-1">
                    <FileText size={14} /> Referencia / Notas:
                  </p>
                  <p className="text-xs text-gray-600 italic mt-1">&quot;{pedido.referencia}&quot;</p>
                </div>
              )}
            </div>

            <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2 pt-2">
              <CreditCard className="text-blue-700" size={20} /> Método de Pago
            </h3>

            <p className="text-sm font-bold text-gray-800 capitalize bg-gray-50 p-3 rounded-xl border border-gray-200">
              {pedido.metodo_pago?.replace("_", " ")}
            </p>
          </div>

          {/* Tabla de Productos Comprados y Totales */}
          <div className="bg-white rounded-3xl p-8 shadow-md border border-gray-100 space-y-6 flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center gap-2">
                <Truck className="text-blue-700" size={20} /> Productos Adquiridos
              </h3>

              <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto pr-1 mt-3 space-y-3">
                {pedido.detalle_pedidos && pedido.detalle_pedidos.length > 0 ? (
                  pedido.detalle_pedidos.map((prod: { id?: number; nombre_producto?: string; cantidad: number; precio_unitario: number; subtotal: number }) => (
                    <div key={prod.id || prod.nombre_producto} className="pt-3 flex items-center justify-between gap-4 text-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center font-bold text-blue-700 shrink-0 border border-gray-200">
                          {prod.cantidad}x
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 line-clamp-1">{prod.nombre_producto}</p>
                          <p className="text-xs text-gray-500">
                            Precio un.: ${Number(prod.precio_unitario).toLocaleString("es-CL")}
                          </p>
                        </div>
                      </div>
                      <span className="font-extrabold text-blue-700 shrink-0">
                        ${Number(prod.subtotal).toLocaleString("es-CL")}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-500 py-2 italic">Sin registros de detalle de productos.</p>
                )}
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4 space-y-3 bg-gray-50 p-4 rounded-2xl">
              <div className="flex justify-between text-gray-600 text-sm">
                <span>Subtotal</span>
                <span className="font-semibold text-gray-900">${Number(pedido.subtotal).toLocaleString("es-CL")}</span>
              </div>

              <div className="flex justify-between text-gray-600 text-sm">
                <span>Envío</span>
                <span className="text-green-600 font-semibold">GRATIS</span>
              </div>

              <div className="border-t border-gray-200 pt-3 flex justify-between items-baseline text-xl font-black text-gray-900">
                <span>Total Pedido</span>
                <span className="text-blue-700">${Number(pedido.total).toLocaleString("es-CL")}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
