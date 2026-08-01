import {
  AdminStat,
  AdminProduct,
  AdminOrder,
  AdminCustomer,
  AdminCategory,
} from "../types/admin";
import { supabase } from "@/lib/supabase";

export async function getAdminProducts(): Promise<AdminProduct[]> {
  try {
    const { data, error } = await supabase
      .from("productos")
      .select("*")
      .order("id", { ascending: true });

    if (error || !data) {
      console.error("Error obteniendo productos para admin:", error);
      return [];
    }

    return data.map((p: any) => {
      const stock = p.stock ?? 10;
      let estado: "En Stock" | "Bajo Stock" | "Agotado" = "En Stock";
      if (stock === 0) estado = "Agotado";
      else if (stock <= 5) estado = "Bajo Stock";

      return {
        id: p.id,
        nombre: p.nombre,
        categoria: p.categoria || "General",
        precio: p.precio,
        precioAnterior: p.precio_anterior ?? p.precioAnterior,
        stock,
        rating: p.rating ?? 5.0,
        reviews: p.reviews ?? 0,
        imagen: p.imagen,
        estado,
      };
    });
  } catch (err) {
    console.error("Error en getAdminProducts:", err);
    return [];
  }
}

export async function getLowStockProducts(): Promise<AdminProduct[]> {
  const all = await getAdminProducts();
  return all.filter((p) => p.stock <= 5);
}

export async function getAdminStats(): Promise<AdminStat[]> {
  try {
    const { data: pedidos } = await supabase.from("pedidos").select("total, estado");
    const { count: totalClientes } = await supabase.from("clientes").select("*", { count: "exact", head: true });
    const { count: totalCategorias } = await supabase.from("categorias").select("*", { count: "exact", head: true });
    const { data: productos } = await supabase.from("productos").select("stock");

    const totalVentas = (pedidos || []).reduce((acc, p) => acc + Number(p.total || 0), 0);
    const cantPedidos = pedidos?.length || 0;
    const cantClientes = totalClientes || 0;
    const cantCategorias = totalCategorias || 0;
    const cantProductos = productos?.length || 0;

    const pedidosPendientes = (pedidos || []).filter(
      (p) => (p.estado || "Pendiente") === "Pendiente"
    ).length;

    const pedidosEntregados = (pedidos || []).filter((p) =>
      ["Entregado", "Completado"].includes(p.estado || "")
    ).length;

    const productosSinStock = (productos || []).filter(
      (p) => (p.stock ?? 0) === 0
    ).length;

    return [
      {
        id: "productos",
        label: "Total Productos",
        value: String(cantProductos),
        change: "Catálogo",
        isPositive: true,
        iconName: "package",
        bgColor: "bg-purple-50 text-purple-600 border-purple-200",
        textColor: "text-purple-600",
      },
      {
        id: "categorias",
        label: "Total Categorías",
        value: String(cantCategorias),
        change: "Secciones",
        isPositive: true,
        iconName: "tags",
        bgColor: "bg-teal-50 text-teal-600 border-teal-200",
        textColor: "text-teal-600",
      },
      {
        id: "clientes",
        label: "Total Clientes",
        value: String(cantClientes),
        change: "Registrados",
        isPositive: true,
        iconName: "users",
        bgColor: "bg-indigo-50 text-indigo-600 border-indigo-200",
        textColor: "text-indigo-600",
      },
      {
        id: "pedidos",
        label: "Total Pedidos",
        value: String(cantPedidos),
        change: "Histórico",
        isPositive: true,
        iconName: "shopping-bag",
        bgColor: "bg-blue-50 text-blue-600 border-blue-200",
        textColor: "text-blue-600",
      },
      {
        id: "ventas",
        label: "Ventas Totales",
        value: `$${totalVentas.toLocaleString("es-CL")}`,
        change: "Ingresos",
        isPositive: true,
        iconName: "dollar",
        bgColor: "bg-emerald-50 text-emerald-600 border-emerald-200",
        textColor: "text-emerald-600",
      },
      {
        id: "pendientes",
        label: "Pedidos Pendientes",
        value: String(pedidosPendientes),
        change: "Por atender",
        isPositive: false,
        iconName: "clock",
        bgColor: "bg-amber-50 text-amber-600 border-amber-200",
        textColor: "text-amber-600",
      },
      {
        id: "entregados",
        label: "Pedidos Entregados",
        value: String(pedidosEntregados),
        change: "Completados",
        isPositive: true,
        iconName: "check-circle",
        bgColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
        textColor: "text-emerald-700",
      },
      {
        id: "sin-stock",
        label: "Productos sin Stock",
        value: String(productosSinStock),
        change: "Stock Cero",
        isPositive: false,
        iconName: "alert-triangle",
        bgColor: "bg-rose-50 text-rose-600 border-rose-200",
        textColor: "text-rose-600",
      },
    ];
  } catch (e) {
    console.error("Error calculando getAdminStats:", e);
    return [
      { id: "productos", label: "Total Productos", value: "0", change: "Catálogo", isPositive: true, iconName: "package", bgColor: "bg-purple-50 text-purple-600 border-purple-200", textColor: "text-purple-600" },
      { id: "categorias", label: "Total Categorías", value: "0", change: "Secciones", isPositive: true, iconName: "tags", bgColor: "bg-teal-50 text-teal-600 border-teal-200", textColor: "text-teal-600" },
      { id: "clientes", label: "Total Clientes", value: "0", change: "Registrados", isPositive: true, iconName: "users", bgColor: "bg-indigo-50 text-indigo-600 border-indigo-200", textColor: "text-indigo-600" },
      { id: "pedidos", label: "Total Pedidos", value: "0", change: "Histórico", isPositive: true, iconName: "shopping-bag", bgColor: "bg-blue-50 text-blue-600 border-blue-200", textColor: "text-blue-600" },
      { id: "ventas", label: "Ventas Totales", value: "$0", change: "Ingresos", isPositive: true, iconName: "dollar", bgColor: "bg-emerald-50 text-emerald-600 border-emerald-200", textColor: "text-emerald-600" },
      { id: "pendientes", label: "Pedidos Pendientes", value: "0", change: "Por atender", isPositive: false, iconName: "clock", bgColor: "bg-amber-50 text-amber-600 border-amber-200", textColor: "text-amber-600" },
      { id: "entregados", label: "Pedidos Entregados", value: "0", change: "Completados", isPositive: true, iconName: "check-circle", bgColor: "bg-emerald-50 text-emerald-700 border-emerald-200", textColor: "text-emerald-700" },
      { id: "sin-stock", label: "Productos sin Stock", value: "0", change: "Stock Cero", isPositive: false, iconName: "alert-triangle", bgColor: "bg-rose-50 text-rose-600 border-rose-200", textColor: "text-rose-600" },
    ];
  }
}

export async function getAdminOrders(): Promise<AdminOrder[]> {
  try {
    const { data, error } = await supabase
      .from("pedidos")
      .select("*, detalle_pedidos(*)")
      .order("created_at", { ascending: false });

    if (error || !data) {
      console.error("Error obteniendo pedidos para admin:", error);
      return [];
    }

    return data.map((p: any) => ({
      id: p.numero_orden || p.id,
      cliente: p.nombre_cliente || p.email || "Cliente",
      email: p.email || "",
      total: Number(p.total || 0),
      estado: p.estado || "Pendiente",
      fecha: new Date(p.created_at).toLocaleDateString("es-CL"),
      metodoPago: p.metodo_pago || "Tarjeta",
      itemsCount: p.detalle_pedidos?.length || 0,
    }));
  } catch (err) {
    console.error("Error en getAdminOrders:", err);
    return [];
  }
}

export async function getAdminCustomers(): Promise<AdminCustomer[]> {
  try {
    const { data, error } = await supabase
      .from("clientes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data) {
      console.error("Error obteniendo clientes para admin:", error);
      return [];
    }

    return data.map((c: any) => ({
      id: c.id,
      nombre: c.nombre_completo || c.email || "Cliente",
      email: c.email || "",
      telefono: c.telefono || "+56 9 ---- ----",
      ciudad: c.ciudad || "Santiago",
      totalOrdenes: 1,
      totalGastado: 0,
      fechaRegistro: new Date(c.created_at || Date.now()).toLocaleDateString("es-CL"),
    }));
  } catch (err) {
    console.error("Error en getAdminCustomers:", err);
    return [];
  }
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  try {
    const { data, error } = await supabase
      .from("categorias")
      .select("*")
      .order("id", { ascending: true });

    if (error || !data) {
      console.error("Error obteniendo categorías de Supabase:", error);
      return [];
    }

    return data.map((c: any) => ({
      id: c.id,
      nombre: c.nombre,
      slug: c.slug || c.nombre.toLowerCase(),
      totalProductos: 0,
      imagen: c.imagen || "/images/laptop.png",
      estado: c.estado === "Inactiva" ? "Inactiva" : "Activa",
    }));
  } catch (err) {
    console.error("Error en getAdminCategories:", err);
    return [];
  }
}
