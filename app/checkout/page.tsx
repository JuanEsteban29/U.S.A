"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useOrder, OrderDetails } from "../context/OrderContext";
import { supabase } from "@/lib/supabase";
import {
  ShieldCheck,
  CreditCard,
  Truck,
  ArrowLeft,
  Lock,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  Building2,
  Globe,
  MapPin,
  FileText,
  Banknote,
  Building,
  Smartphone,
  MessageCircle,
  PhoneCall,
} from "lucide-react";

type FormErrors = {
  nombreCompleto?: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  ciudad?: string;
  pais?: string;
  codigoPostal?: string;
};

export default function CheckoutPage() {
  const { carrito, totalPrecio, totalItems, vaciarCarrito } = useCart();
  const { user, cliente } = useAuth();
  const { guardarOrden, generarNumeroOrden } = useOrder();
  const router = useRouter();

  const [formData, setFormData] = useState({
    nombreCompleto: "",
    email: "",
    telefono: "",
    direccion: "",
    ciudad: "",
    pais: "Estados Unidos",
    codigoPostal: "33101",
    referencia: "",
    notasPedido: "",
  });

  useEffect(() => {
    if (user || cliente) {
      setFormData((prev) => ({
        ...prev,
        nombreCompleto: cliente?.nombre_completo || prev.nombreCompleto,
        email: user?.email || prev.email,
        telefono: cliente?.telefono || prev.telefono,
        direccion: cliente?.direccion || prev.direccion,
        ciudad: cliente?.ciudad || prev.ciudad,
        codigoPostal: cliente?.codigo_postal || prev.codigoPostal,
      }));
    }
  }, [user, cliente]);

  const [metodoPago, setMetodoPago] = useState<
    "ach_transfer" | "zelle" | "pago_contra_entrega" | "whatsapp" | "telefono"
  >("ach_transfer");

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Desglose Financiero (USD $)
  const subtotal = totalPrecio;
  const envio = 0; // Envío Gratis
  const total = subtotal;

  const validarFormulario = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.nombreCompleto.trim()) {
      newErrors.nombreCompleto = "El nombre completo es obligatorio";
    }

    if (!formData.email.trim()) {
      newErrors.email = "El correo electrónico es obligatorio";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Por favor ingresa un correo electrónico válido";
    }

    if (!formData.telefono.trim()) {
      newErrors.telefono = "El teléfono de contacto es obligatorio";
    }

    if (!formData.direccion.trim()) {
      newErrors.direccion = "La dirección de envío es obligatoria";
    }

    if (!formData.ciudad.trim()) {
      newErrors.ciudad = "La ciudad es obligatoria";
    }

    if (!formData.pais.trim()) {
      newErrors.pais = "El país es obligatorio";
    }

    if (!formData.codigoPostal.trim()) {
      newErrors.codigoPostal = "El código postal es obligatorio";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!validarFormulario()) {
      window.scrollTo({ top: 100, behavior: "smooth" });
      return;
    }

    try {
      setIsSubmitting(true);
      const numeroOrden = generarNumeroOrden();

      // 1. Crear registro en la tabla `pedidos` de Supabase (con estado_pago = 'Pendiente de Pago')
      let { data: pedido, error: pedidoError } = await supabase
        .from("pedidos")
        .insert({
          numero_orden: numeroOrden,
          cliente_id: user?.id || null,
          nombre_cliente: formData.nombreCompleto,
          email: formData.email,
          telefono: formData.telefono,
          direccion: formData.direccion,
          ciudad: formData.ciudad,
          pais: formData.pais,
          codigo_postal: formData.codigoPostal,
          referencia: formData.referencia || null,
          subtotal,
          impuestos: 0,
          envio,
          total,
          estado: "Pendiente",
          estado_pago: "Pendiente de Pago",
          metodo_pago: metodoPago,
          notas_pedido: formData.notasPedido || null,
        })
        .select()
        .single();

      // Fallback si la columna estado_pago aún no existe en Supabase
      if (pedidoError && (pedidoError.code === "PGRST204" || pedidoError.message?.includes("estado_pago"))) {
        const resFb = await supabase
          .from("pedidos")
          .insert({
            numero_orden: numeroOrden,
            cliente_id: user?.id || null,
            nombre_cliente: formData.nombreCompleto,
            email: formData.email,
            telefono: formData.telefono,
            direccion: formData.direccion,
            ciudad: formData.ciudad,
            pais: formData.pais,
            codigo_postal: formData.codigoPostal,
            referencia: formData.referencia || null,
            subtotal,
            impuestos: 0,
            envio,
            total,
            estado: "Pendiente",
            metodo_pago: metodoPago,
            notas_pedido: formData.notasPedido || null,
          })
          .select()
          .single();
        pedido = resFb.data;
        pedidoError = resFb.error;
      }

      if (pedidoError) {
        console.error("Error al crear pedido en Supabase:", pedidoError);
        throw new Error("No se pudo registrar la orden en la base de datos.");
      }

      // 2. Crear registros correspondientes en `detalle_pedidos`
      if (pedido) {
        const detalles = carrito.map((item) => ({
          pedido_id: pedido.id,
          producto_id: item.id,
          nombre_producto: item.nombre,
          precio_unitario: item.precio,
          cantidad: item.cantidad,
          subtotal: item.precio * item.cantidad,
        }));

        const { error: detallesError } = await supabase
          .from("detalle_pedidos")
          .insert(detalles);

        if (detallesError) {
          console.error("Error al registrar detalle_pedidos:", detallesError);
        }
      }

      // 3. Descontar automáticamente el stock de cada producto
      for (const item of carrito) {
        try {
          const { data: prodData } = await supabase
            .from("productos")
            .select("stock")
            .eq("id", item.id)
            .single();

          if (prodData && prodData.stock !== null) {
            const nuevoStock = Math.max(0, prodData.stock - item.cantidad);
            await supabase
              .from("productos")
              .update({ stock: nuevoStock })
              .eq("id", item.id);
          }
        } catch (stockErr) {
          console.error(`Error actualizando stock para producto ${item.id}:`, stockErr);
        }
      }

      // 4. Guardar en OrderContext
      const nuevaOrden: OrderDetails = {
        id: numeroOrden,
        fecha: new Date().toLocaleDateString("es-CL", {
          year: "numeric",
          month: "long",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        cliente: {
          nombreCompleto: formData.nombreCompleto,
          email: formData.email,
          telefono: formData.telefono,
          direccion: formData.direccion,
          ciudad: formData.ciudad,
          estadoProvincia: formData.pais,
          codigoPostal: formData.codigoPostal,
          notasPedido: formData.notasPedido,
        },
        metodoPago,
        items: [...carrito],
        subtotal,
        impuestos: 0,
        envio,
        total,
      };

      guardarOrden(nuevaOrden);

      // 5. Vaciar el carrito
      await vaciarCarrito();

      // 6. Redirigir a /pedido-exitoso
      router.push(`/pedido-exitoso?numero_orden=${numeroOrden}&metodo_pago=${metodoPago}`);
    } catch (err: any) {
      console.error("Error al procesar la compra:", err);
      setErrorMessage(err.message || "Ocurrió un problema al procesar tu compra. Por favor reintenta.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (carrito.length === 0) {
    return (
      <>
        <Navbar />
        <main className="max-w-4xl mx-auto px-6 py-20 text-center">
          <div className="bg-white rounded-3xl p-12 shadow-lg border border-gray-100 max-w-lg mx-auto">
            <div className="w-20 h-20 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag size={40} />
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-3">
              No tienes productos para finalizar compra
            </h2>
            <p className="text-gray-500 mb-8">
              Agrega artículos a tu carrito antes de continuar al Checkout.
            </p>
            <Link
              href="/catalogo"
              className="inline-block bg-blue-700 hover:bg-blue-800 text-white font-bold px-8 py-4 rounded-xl transition shadow"
            >
              Explorar Productos
            </Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12 flex-1 w-full">
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/carrito"
            className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-blue-700 transition"
          >
            <ArrowLeft size={18} /> Volver al Carrito
          </Link>
        </div>

        <h1 className="text-4xl font-extrabold text-gray-900 mb-8 flex items-center gap-3">
          <Lock className="text-blue-700" size={32} />
          Finalizar Compra y Coordinar Pago
        </h1>

        {errorMessage && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-sm font-semibold flex items-center gap-3">
            <AlertCircle size={20} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmitOrder}>
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Formulario (2 Columnas) */}
            <div className="lg:col-span-2 space-y-8">
              {/* Sección 1: Datos Personales y Despacho */}
              <div className="bg-white rounded-3xl p-8 shadow-md border border-gray-100 space-y-6">
                <h2 className="text-2xl font-bold text-gray-900 border-b border-gray-100 pb-4 flex items-center gap-3">
                  <Truck className="text-blue-700" size={24} />
                  1. Información de Envío y Despacho
                </h2>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Nombre Completo */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Nombre Completo <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: John Smith"
                      value={formData.nombreCompleto}
                      onChange={(e) => {
                        setFormData({ ...formData, nombreCompleto: e.target.value });
                        if (errors.nombreCompleto) setErrors({ ...errors, nombreCompleto: "" });
                      }}
                      className={`w-full px-4 py-3 rounded-xl border text-sm focus:ring-2 outline-none transition ${
                        errors.nombreCompleto
                          ? "border-red-500 focus:ring-red-200 bg-red-50/30"
                          : "border-gray-300 focus:ring-blue-500"
                      }`}
                    />
                    {errors.nombreCompleto && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.nombreCompleto}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Correo Electrónico <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      placeholder="john@ejemplo.com"
                      value={formData.email}
                      onChange={(e) => {
                        setFormData({ ...formData, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: "" });
                      }}
                      className={`w-full px-4 py-3 rounded-xl border text-sm focus:ring-2 outline-none transition ${
                        errors.email
                          ? "border-red-500 focus:ring-red-200 bg-red-50/30"
                          : "border-gray-300 focus:ring-blue-500"
                      }`}
                    />
                    {errors.email && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Teléfono */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Teléfono de Contacto <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="+1 (305) 123-4567"
                      value={formData.telefono}
                      onChange={(e) => {
                        setFormData({ ...formData, telefono: e.target.value });
                        if (errors.telefono) setErrors({ ...errors, telefono: "" });
                      }}
                      className={`w-full px-4 py-3 rounded-xl border text-sm focus:ring-2 outline-none transition ${
                        errors.telefono
                          ? "border-red-500 focus:ring-red-200 bg-red-50/30"
                          : "border-gray-300 focus:ring-blue-500"
                      }`}
                    />
                    {errors.telefono && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.telefono}
                      </p>
                    )}
                  </div>

                  {/* Dirección */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Dirección de Envío <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="1234 Biscayne Blvd, Suite 500"
                      value={formData.direccion}
                      onChange={(e) => {
                        setFormData({ ...formData, direccion: e.target.value });
                        if (errors.direccion) setErrors({ ...errors, direccion: "" });
                      }}
                      className={`w-full px-4 py-3 rounded-xl border text-sm focus:ring-2 outline-none transition ${
                        errors.direccion
                          ? "border-red-500 focus:ring-red-200 bg-red-50/30"
                          : "border-gray-300 focus:ring-blue-500"
                      }`}
                    />
                    {errors.direccion && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.direccion}
                      </p>
                    )}
                  </div>

                  {/* Ciudad */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Ciudad / Estado <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Miami, FL"
                        value={formData.ciudad}
                        onChange={(e) => {
                          setFormData({ ...formData, ciudad: e.target.value });
                          if (errors.ciudad) setErrors({ ...errors, ciudad: "" });
                        }}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:ring-2 outline-none transition ${
                          errors.ciudad
                            ? "border-red-500 focus:ring-red-200 bg-red-50/30"
                            : "border-gray-300 focus:ring-blue-500"
                        }`}
                      />
                      <Building2 size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
                    </div>
                    {errors.ciudad && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.ciudad}
                      </p>
                    )}
                  </div>

                  {/* País */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      País <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Estados Unidos"
                        value={formData.pais}
                        onChange={(e) => {
                          setFormData({ ...formData, pais: e.target.value });
                          if (errors.pais) setErrors({ ...errors, pais: "" });
                        }}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm focus:ring-2 outline-none transition ${
                          errors.pais
                            ? "border-red-500 focus:ring-red-200 bg-red-50/30"
                            : "border-gray-300 focus:ring-blue-500"
                        }`}
                      />
                      <Globe size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
                    </div>
                    {errors.pais && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.pais}
                      </p>
                    )}
                  </div>

                  {/* Código Postal */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Código Postal (Zip Code) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="33101"
                      value={formData.codigoPostal}
                      onChange={(e) => {
                        setFormData({ ...formData, codigoPostal: e.target.value });
                        if (errors.codigoPostal) setErrors({ ...errors, codigoPostal: "" });
                      }}
                      className={`w-full px-4 py-3 rounded-xl border text-sm focus:ring-2 outline-none transition ${
                        errors.codigoPostal
                          ? "border-red-500 focus:ring-red-200 bg-red-50/30"
                          : "border-gray-300 focus:ring-blue-500"
                      }`}
                    />
                    {errors.codigoPostal && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.codigoPostal}
                      </p>
                    )}
                  </div>

                  {/* Referencia de Envío */}
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Referencia o Apartamento
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Ej: Dejar en recepción o portón lateral"
                        value={formData.referencia}
                        onChange={(e) => setFormData({ ...formData, referencia: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition"
                      />
                      <MapPin size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
                    </div>
                  </div>

                  {/* Notas del Cliente / Instrucciones Especiales */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-gray-700 mb-1">
                      Notas del Cliente (Instrucciones Especiales)
                    </label>
                    <div className="relative">
                      <textarea
                        rows={3}
                        placeholder="Escribe instrucciones especiales sobre el pedido o tu horario preferido para coordinar el pago..."
                        value={formData.notasPedido}
                        onChange={(e) => setFormData({ ...formData, notasPedido: e.target.value })}
                        className="w-full p-3.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sección 2: Método de Pago Directo */}
              <div className="bg-white rounded-3xl p-8 shadow-md border border-gray-100 space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 border-b border-gray-100 pb-2 flex items-center gap-3">
                    <CreditCard className="text-blue-700" size={24} />
                    2. Método de Pago (Coordinación Directa)
                  </h2>
                  <p className="text-xs text-gray-500 mt-2">
                    Selecciona cómo prefieres realizar o coordinar el pago de tu orden con nuestro equipo comercial.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {/* Transferencia Bancaria (ACH / Wire Transfer) */}
                  <div
                    onClick={() => setMetodoPago("ach_transfer")}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between gap-3 ${
                      metodoPago === "ach_transfer"
                        ? "border-blue-700 bg-blue-50/50 shadow-md ring-2 ring-blue-200"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl self-start ${metodoPago === "ach_transfer" ? "bg-blue-700 text-white" : "bg-gray-100 text-gray-600"}`}>
                      <Building size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">ACH / Wire Transfer</h4>
                      <p className="text-xs text-gray-500 mt-1">Transferencia bancaria directa en EE. UU.</p>
                    </div>
                  </div>

                  {/* Zelle */}
                  <div
                    onClick={() => setMetodoPago("zelle")}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between gap-3 ${
                      metodoPago === "zelle"
                        ? "border-purple-600 bg-purple-50/50 shadow-md ring-2 ring-purple-200"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl self-start ${metodoPago === "zelle" ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-600"}`}>
                      <Smartphone size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">Zelle</h4>
                      <p className="text-xs text-gray-500 mt-1">Envío rápido mediante la app Zelle</p>
                    </div>
                  </div>

                  {/* Pago Contra Entrega */}
                  <div
                    onClick={() => setMetodoPago("pago_contra_entrega")}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between gap-3 ${
                      metodoPago === "pago_contra_entrega"
                        ? "border-emerald-600 bg-emerald-50/50 shadow-md ring-2 ring-emerald-200"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl self-start ${metodoPago === "pago_contra_entrega" ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-600"}`}>
                      <Banknote size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">Pago Contra Entrega</h4>
                      <p className="text-xs text-gray-500 mt-1">Paga en efectivo al recibir la orden</p>
                    </div>
                  </div>

                  {/* Contactar por WhatsApp */}
                  <div
                    onClick={() => setMetodoPago("whatsapp")}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between gap-3 ${
                      metodoPago === "whatsapp"
                        ? "border-green-600 bg-green-50/50 shadow-md ring-2 ring-green-200"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl self-start ${metodoPago === "whatsapp" ? "bg-green-600 text-white" : "bg-gray-100 text-gray-600"}`}>
                      <MessageCircle size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">Contactar por WhatsApp</h4>
                      <p className="text-xs text-gray-500 mt-1">Abre un chat para coordinar el pago</p>
                    </div>
                  </div>

                  {/* Contactar por Teléfono */}
                  <div
                    onClick={() => setMetodoPago("telefono")}
                    className={`p-5 rounded-2xl border-2 cursor-pointer transition flex flex-col justify-between gap-3 ${
                      metodoPago === "telefono"
                        ? "border-amber-600 bg-amber-50/50 shadow-md ring-2 ring-amber-200"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl self-start ${metodoPago === "telefono" ? "bg-amber-600 text-white" : "bg-gray-100 text-gray-600"}`}>
                      <PhoneCall size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">Contactar por Teléfono</h4>
                      <p className="text-xs text-gray-500 mt-1">Un ejecutivo llamará para coordinar</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Resumen del Carrito y Totales (1 Columna) */}
            <div className="space-y-6">
              <div className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100 space-y-6 sticky top-28">
                <h2 className="text-2xl font-bold text-gray-900 border-b border-gray-100 pb-4">
                  Productos del Carrito
                </h2>

                {/* Desglose de Productos */}
                <div className="max-h-80 overflow-y-auto space-y-4 pr-1 divide-y divide-gray-100">
                  {carrito.map((item) => (
                    <div key={item.id} className="pt-3 space-y-1">
                      <div className="flex items-center gap-3">
                        <div className="relative w-14 h-14 bg-gray-100 rounded-xl overflow-hidden shrink-0 border border-gray-200">
                          <Image src={item.imagen} alt={item.nombre} fill className="object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 text-sm truncate">{item.nombre}</p>
                          <div className="flex items-center justify-between text-xs text-gray-500 mt-0.5">
                            <span>Precio: <strong>${item.precio.toLocaleString("en-US")}</strong></span>
                            <span>Cant: <strong>{item.cantidad}</strong></span>
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between items-center text-xs font-bold text-gray-700 pt-1">
                        <span className="text-gray-400">Subtotal</span>
                        <span className="text-blue-700">${(item.precio * item.cantidad).toLocaleString("en-US")}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Totales */}
                <div className="border-t border-gray-200 pt-4 space-y-2.5">
                  <div className="flex justify-between text-gray-600 text-sm">
                    <span>Subtotal</span>
                    <span className="font-semibold text-gray-900">${subtotal.toLocaleString("en-US")}</span>
                  </div>

                  <div className="flex justify-between text-gray-600 text-sm">
                    <span>Envío</span>
                    <span className="text-green-600 font-semibold">GRATIS</span>
                  </div>

                  <div className="border-t border-gray-200 pt-4 flex justify-between items-baseline">
                    <span className="text-lg font-bold text-gray-900">Total General</span>
                    <span className="text-3xl font-black text-blue-700">
                      ${total.toLocaleString("en-US")}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white font-extrabold py-4 rounded-2xl transition shadow-lg hover:shadow-blue-200 active:scale-95 text-lg flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                      </svg>
                      Registrando Orden...
                    </span>
                  ) : (
                    <>
                      <CheckCircle2 size={22} />
                      Confirmar Pedido (${total.toLocaleString("en-US")})
                    </>
                  )}
                </button>

                <div className="pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-500">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} className="text-blue-600 shrink-0" />
                    <span>Compra protegida con Garantía LUXORA Global</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Lock size={16} className="text-gray-400 shrink-0" />
                    <span>Coordinación directa de pago sin pasarelas automáticas</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </main>
    </>
  );
}
