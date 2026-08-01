"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { supabase } from "@/lib/supabase";
import { ShoppingBag, ArrowLeft, CheckCircle2, ChevronRight, PackageCheck } from "lucide-react";

export default function MisPedidosPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }

    async function fetchPedidos() {
      if (!user) return;
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("pedidos")
          .select("*, detalle_pedidos(*)")
          .or(`cliente_id.eq.${user.id},email.eq.${user.email}`)
          .order("created_at", { ascending: false });

        if (!error && data) {
          setPedidos(data);
        }
      } catch (e) {
        console.error("Error al cargar pedidos del usuario:", e);
      } finally {
        setLoading(false);
      }
    }

    if (user) {
      fetchPedidos();
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <>
        <Navbar />
        <div className="max-w-7xl mx-auto px-6 py-16 text-center text-gray-500">
          Cargando pedidos...
        </div>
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

      <main className="max-w-5xl mx-auto px-6 py-12 flex-1 w-full space-y-8">
        <div className="flex items-center gap-4 mb-4">
          <Link
            href="/catalogo"
            className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-blue-700 transition"
          >
            <ArrowLeft size={18} /> Explorar catálogo
          </Link>
        </div>

        <div className="flex items-center justify-between border-b border-gray-200 pb-6">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 flex items-center gap-3">
              <ShoppingBag className="text-blue-700" size={36} />
              Mis Pedidos
            </h1>
            <p className="text-gray-500 text-base mt-1">
              Historial de órdenes asociadas a {user.email}
            </p>
          </div>

          <span className="bg-blue-100 text-blue-800 font-bold px-4 py-2 rounded-full text-sm">
            {pedidos.length} {pedidos.length === 1 ? "pedido" : "pedidos"}
          </span>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-3xl p-8 shadow-md border border-gray-100 animate-pulse space-y-4">
                <div className="h-6 bg-gray-200 rounded w-1/3" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : pedidos.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-lg border border-gray-100 max-w-xl mx-auto my-8 space-y-4">
            <div className="w-20 h-20 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center mx-auto">
              <ShoppingBag size={40} />
            </div>
            <h3 className="text-2xl font-extrabold text-gray-900">
              Aún no has realizado pedidos
            </h3>
            <p className="text-gray-500 text-sm">
              Cuando confirmes tus compras, el seguimiento de tus órdenes aparecerá aquí.
            </p>
            <Link href="/catalogo">
              <button className="mt-4 bg-blue-700 hover:bg-blue-800 text-white font-bold px-6 py-3 rounded-xl transition shadow">
                Explorar Catálogo
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {pedidos.map((orden) => {
              const cantProductos = orden.detalle_pedidos?.reduce((acc: number, d: any) => acc + d.cantidad, 0) || orden.detalle_pedidos?.length || 0;
              const targetId = orden.numero_orden;

              return (
                <div
                  key={orden.id}
                  className="bg-white rounded-3xl p-8 shadow-md border border-gray-100 space-y-6 hover:border-gray-300 transition"
                >
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-gray-100 pb-4 gap-2">
                    <div>
                      <span className="text-xs font-bold text-blue-700 uppercase tracking-widest">
                        N° Orden: {orden.numero_orden}
                      </span>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Fecha: {new Date(orden.created_at).toLocaleDateString("es-CL", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>

                    <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border self-start sm:self-auto ${getBadgeEstado(orden.estado)}`}>
                      <CheckCircle2 size={14} /> {orden.estado || "Pendiente"}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4 text-sm bg-gray-50 p-4 rounded-2xl">
                    <div>
                      <span className="text-xs text-gray-400 font-bold uppercase block">Cantidad de Productos</span>
                      <span className="font-extrabold text-gray-900">{cantProductos} {cantProductos === 1 ? "unidad" : "unidades"}</span>
                    </div>

                    <div>
                      <span className="text-xs text-gray-400 font-bold uppercase block">Método de Pago</span>
                      <span className="font-extrabold text-gray-900 capitalize">{orden.metodo_pago?.replace("_", " ")}</span>
                    </div>

                    <div>
                      <span className="text-xs text-gray-400 font-bold uppercase block">Total</span>
                      <span className="font-black text-xl text-blue-700">${Number(orden.total).toLocaleString("es-CL")}</span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <Link
                      href={`/mis-pedidos/${encodeURIComponent(targetId)}`}
                      className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-bold px-6 py-2.5 rounded-xl transition shadow text-sm"
                    >
                      Ver detalle <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
