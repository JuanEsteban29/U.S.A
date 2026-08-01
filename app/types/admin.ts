export type AdminStat = {
  id: string;
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  iconName: "package" | "shopping-bag" | "users" | "dollar" | "alert-triangle" | "tags" | "clock" | "check-circle" | string;
  bgColor: string;
  textColor: string;
};

export type AdminProduct = {
  id: number;
  nombre: string;
  categoria: string;
  categoria_id?: number | null;
  precio: number;
  precioAnterior?: number | null;
  precio_anterior?: number | null;
  descuento?: number | null;
  stock: number;
  rating?: number;
  reviews?: number;
  envio?: string;
  imagen: string;
  descripcion?: string;
  estado: "Activo" | "Inactivo" | "En Stock" | "Bajo Stock" | "Agotado";
  created_at?: string;
};

export type ProductoFormInput = {
  nombre: string;
  categoria: string;
  categoria_id?: number | null;
  precio: number;
  precio_anterior?: number | null;
  descuento?: number | null;
  stock: number;
  rating?: number;
  envio?: string;
  imagen: string;
  descripcion?: string;
  estado: "Activo" | "Inactivo";
};

export type AdminOrder = {
  id: string; // Ej: LUX-20260730-1842
  cliente: string;
  email: string;
  total: number;
  estado: "Completado" | "Procesando" | "Pendiente" | "Cancelado";
  fecha: string;
  metodoPago: string;
  itemsCount: number;
};

export type AdminCustomer = {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  ciudad: string;
  totalOrdenes: number;
  totalGastado: number;
  fechaRegistro: string;
};

export type AdminCustomerFull = {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  direccion: string;
  ciudad: string;
  pais: string;
  codigo_postal: string;
  estado: "Activo" | "Inactivo";
  created_at: string;
  fechaRegistro: string;
  totalOrdenes: number;
  totalGastado: number;
  promedioCompra: number;
  ultimaCompra: string;
  pedidos?: any[];
};

export type AdminCategory = {
  id: number;
  nombre: string;
  slug: string;
  descripcion?: string | null;
  imagen: string;
  totalProductos: number;
  estado: "Activa" | "Inactiva";
  created_at?: string;
};

export type CategoriaFormInput = {
  nombre: string;
  descripcion: string;
  imagen: string;
  estado: "Activa" | "Inactiva";
};

export type AdminDetallePedido = {
  id: number;
  pedido_id: string;
  producto_id: number;
  nombre_producto: string;
  precio_unitario: number;
  cantidad: number;
  subtotal: number;
  productos?: {
    imagen: string;
  };
};

export type AdminPedidoCompleto = {
  id: string;
  numero_orden: string;
  cliente_id?: string | null;
  nombre_cliente: string;
  email: string;
  telefono?: string | null;
  direccion?: string | null;
  ciudad?: string | null;
  pais?: string | null;
  codigo_postal?: string | null;
  referencia?: string | null;
  subtotal: number;
  impuestos: number;
  envio: number;
  total: number;
  estado: "Pendiente" | "Procesando" | "Enviado" | "Entregado" | "Cancelado" | string;
  metodo_pago: string;
  estado_pago?: "Pagado" | "Pendiente de Pago" | "Fallido" | string | null;
  stripe_payment_intent_id?: string | null;
  stripe_session_id?: string | null;
  fecha_pago?: string | null;
  notas_pedido?: string | null;
  created_at: string;
  detalle_pedidos?: AdminDetallePedido[];
};
