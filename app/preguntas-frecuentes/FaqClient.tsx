"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  X,
  ChevronDown,
  ShoppingBag,
  CreditCard,
  Truck,
  RotateCcw,
  User,
  ShieldCheck,
  HelpCircle,
  MessageCircle,
  ArrowRight,
  Layers,
} from "lucide-react";

// Categorías del FAQ
type CategoriaFaq = "todas" | "compras" | "pagos" | "envios" | "devoluciones" | "cuenta" | "garantias";

const categoriasList: { id: CategoriaFaq; nombre: string; icono: any }[] = [
  { id: "todas", nombre: "Todas las preguntas", icono: Layers },
  { id: "compras", nombre: "Compras", icono: ShoppingBag },
  { id: "pagos", nombre: "Pagos", icono: CreditCard },
  { id: "envios", nombre: "Envíos", icono: Truck },
  { id: "devoluciones", nombre: "Devoluciones", icono: RotateCcw },
  { id: "cuenta", nombre: "Mi Cuenta", icono: User },
  { id: "garantias", nombre: "Garantías", icono: ShieldCheck },
];

// Preguntas Frecuentes Organizadas (Fácilmente editables)
const preguntasFaq = [
  // COMPRAS
  {
    id: 1,
    categoria: "compras",
    pregunta: "¿Cómo puedo realizar una compra en LUXORA Global?",
    respuesta:
      "Realizar una compra es muy sencillo. Simplemente navega por nuestro Catálogo, selecciona los productos que deseas, agrégalos a tu Carrito de compras y haz clic en 'Finalizar Compra'. Completa tus datos de despacho y selecciona tu método de pago preferido.",
  },
  {
    id: 2,
    categoria: "compras",
    pregunta: "¿Necesito crear una cuenta para comprar?",
    respuesta:
      "No es estrictamente obligatorio, pero te recomendamos registrarte para poder realizar seguimiento en tiempo real de tus pedidos, guardar tus direcciones de entrega y acceder a ofertas exclusivas para miembros.",
  },
  {
    id: 3,
    categoria: "compras",
    pregunta: "¿Puedo modificar o cancelar mi pedido después de realizarlo?",
    respuesta:
      "Si deseas realizar un cambio en tu pedido, contáctanos inmediatamente a través de nuestro formulario de soporte antes de que la orden pase a estado 'Enviado'. Una vez despachado el paquete, deberás procesar una devolución al recibirlo.",
  },

  // PAGOS
  {
    id: 4,
    categoria: "pagos",
    pregunta: "¿Qué métodos de pago aceptan en la tienda?",
    respuesta:
      "Aceptamos Tarjetas de Crédito y Débito (Visa, Mastercard, AMEX) procesadas de forma segura a través de Stripe, Pago Contra Entrega en efectivo al recibir tu paquete y Transferencia Bancaria directa.",
  },
  {
    id: 5,
    categoria: "pagos",
    pregunta: "¿Es seguro ingresar mi tarjeta de crédito en su plataforma?",
    respuesta:
      "Absolutamente. Todas las transacciones con tarjeta son procesadas a través de la pasarela cifrada de Stripe con encriptación SSL de nivel bancario. LUXORA no almacena los datos de tu tarjeta en nuestros servidores.",
  },
  {
    id: 6,
    categoria: "pagos",
    pregunta: "¿Emiten boleta o factura por las compras?",
    respuesta:
      "Sí, todas nuestras compras incluyen comprobante de compra y boleta/factura electrónica emitida automáticamente a tu correo tras la confirmación de la orden.",
  },

  // ENVÍOS
  {
    id: 7,
    categoria: "envios",
    pregunta: "¿Cuánto tarda en llegar mi pedido?",
    respuesta:
      "Los tiempos de despacho dependen de tu ubicación. Para la Región Metropolitana el plazo es de 24 a 48 horas hábiles. Para regiones del país, el tiempo promedio oscila entre 2 y 4 días hábiles.",
  },
  {
    id: 8,
    categoria: "envios",
    pregunta: "¿Cómo puedo realizar el seguimiento de mi despacho?",
    respuesta:
      "Una vez que tu orden pasa a estado 'Enviado', recibirás un correo electrónico con el número de seguimiento de la empresa de transporte o puedes consultarlo directamente en la sección 'Mis Pedidos' de tu cuenta.",
  },
  {
    id: 9,
    categoria: "envios",
    pregunta: "¿El costo de envío es gratuito?",
    respuesta:
      "Ofrecemos Envío Gratis en compras seleccionadas o promociones activas marcadas con la insignia 'Envío Gratis'. En los demás casos, la tarifa se calcula automáticamente según la ciudad de entrega en el Checkout.",
  },

  // DEVOLUCIONES
  {
    id: 10,
    categoria: "devoluciones",
    pregunta: "¿Cuál es la política de devoluciones o reembolsos?",
    respuesta:
      "Cuentas con 30 días seguidos desde la recepción del producto para solicitar la devolución o cambio sin costo si el artículo presenta fallas de fábrica o no coincide con la descripción ofrecida.",
  },
  {
    id: 11,
    categoria: "devoluciones",
    pregunta: "¿Cómo inicio una solicitud de devolución?",
    respuesta:
      "Ingresa a nuestra página de Contacto, selecciona el asunto 'Garantía / Devolución' e indica tu número de orden. Nuestro equipo te enviará la etiqueta de retorno e instrucciones detalladas.",
  },

  // CUENTA
  {
    id: 12,
    categoria: "cuenta",
    pregunta: "¿Qué hago si olvidé mi contraseña de acceso?",
    respuesta:
      "En la pantalla de Inicio de Sesión, haz clic en '¿Olvidaste tu contraseña?'. Ingresa tu correo registrado y te enviaremos un enlace seguro para restablecerla al instante.",
  },
  {
    id: 13,
    categoria: "cuenta",
    pregunta: "¿Cómo puedo actualizar mi dirección de envío predeterminada?",
    respuesta:
      "Inicia sesión en tu cuenta, dirígete a la sección 'Mi Perfil' y actualiza tus datos de contacto, dirección y código postal. Los cambios se guardarán automáticamente para tus próximas compras.",
  },

  // GARANTÍAS
  {
    id: 14,
    categoria: "garantias",
    pregunta: "¿Todos los productos tienen garantía respaldada?",
    respuesta:
      "Sí. Todos los artículos del catálogo cuentan con la Garantía LUXORA Global de 6 meses contra cualquier defecto de fabricación, adicional a las garantías oficiales de la marca.",
  },
];

export default function FaqClient() {
  const [busqueda, setBusqueda] = useState("");
  const [categoriaActiva, setCategoriaActiva] = useState<CategoriaFaq>("todas");
  const [openId, setOpenId] = useState<number | null>(1); // Primera abierta por defecto

  const query = busqueda.trim().toLowerCase();

  // Filtrado dinámico por categoría y búsqueda en tiempo real
  const preguntasFiltradas = preguntasFaq.filter((p) => {
    const coincideCategoria = categoriaActiva === "todas" || p.categoria === categoriaActiva;
    const coincideBusqueda =
      !query ||
      p.pregunta.toLowerCase().includes(query) ||
      p.respuesta.toLowerCase().includes(query);
    return coincideCategoria && coincideBusqueda;
  });

  const toggleAccordion = (id: number) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <main className="bg-slate-50 min-h-screen text-slate-800">
      {/* ====================================
          HERO BANNER & BUSCADOR
         ==================================== */}
      <section className="relative bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white py-20 px-6 text-center overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-yellow-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 bg-blue-800/60 border border-blue-700/80 px-4 py-1.5 rounded-full text-xs font-bold text-yellow-400 uppercase tracking-widest backdrop-blur-sm">
            <HelpCircle size={16} />
            <span>Centro de Ayuda & Respuestas</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Preguntas <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-500">Frecuentes</span>
          </h1>

          <p className="text-blue-100 text-lg sm:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
            Encuentra respuestas inmediatas a las dudas más comunes sobre tus compras, envíos, métodos de pago y garantías.
          </p>

          {/* BUSCADOR DE PREGUNTAS EN TIEMPO REAL */}
          <div className="max-w-xl mx-auto pt-4 relative">
            <div className="relative">
              <input
                type="text"
                placeholder="Busca por palabra clave (ej: envío, tarjeta, garantía)..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full bg-white text-slate-900 placeholder-slate-400 pl-12 pr-10 py-4 rounded-full text-sm font-medium outline-none focus:ring-4 focus:ring-yellow-400 shadow-2xl transition"
              />
              <Search className="absolute left-4 top-4 text-slate-400" size={20} />
              {busqueda && (
                <button
                  onClick={() => setBusqueda("")}
                  className="absolute right-4 top-3.5 p-1 text-slate-400 hover:text-slate-700 rounded-full transition"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================
          FILTROS POR CATEGORÍA
         ==================================== */}
      <section className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center gap-3 overflow-x-auto pb-4 scrollbar-none justify-start lg:justify-center">
          {categoriasList.map((cat) => {
            const IconComp = cat.icono;
            const esActiva = categoriaActiva === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setCategoriaActiva(cat.id);
                  setOpenId(null);
                }}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs font-bold transition whitespace-nowrap border shrink-0 ${
                  esActiva
                    ? "bg-blue-700 text-white border-blue-700 shadow-lg shadow-blue-500/20 scale-105"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <IconComp size={16} className={esActiva ? "text-yellow-400" : "text-blue-600"} />
                <span>{cat.nombre}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ====================================
          ACORDEÓN DE PREGUNTAS
         ==================================== */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        {preguntasFiltradas.length > 0 ? (
          <div className="space-y-4">
            {preguntasFiltradas.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div
                  key={faq.id}
                  className={`bg-white rounded-3xl border transition duration-300 overflow-hidden shadow-sm hover:shadow-md ${
                    isOpen ? "border-blue-500 ring-2 ring-blue-100" : "border-slate-200"
                  }`}
                >
                  <button
                    onClick={() => toggleAccordion(faq.id)}
                    className="w-full text-left p-6 sm:p-7 flex justify-between items-center gap-4 text-slate-900 font-extrabold text-base sm:text-lg hover:text-blue-700 transition"
                  >
                    <span className="flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600 shrink-0" />
                      {faq.pregunta}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isOpen ? "bg-blue-600 text-white rotate-180" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <ChevronDown size={18} />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-7 sm:px-7 sm:pb-8 text-slate-600 text-sm leading-relaxed border-t border-slate-100 pt-4 animate-fade-in">
                      {faq.respuesta}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-md space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
              <Search size={32} />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">
              No encontramos coincidencias
            </h3>
            <p className="text-slate-500 text-xs">
              No hay preguntas que coincidan con &quot;<strong className="text-slate-800">{busqueda}</strong>&quot; en esta categoría.
            </p>
            <button
              onClick={() => {
                setBusqueda("");
                setCategoriaActiva("todas");
              }}
              className="bg-blue-700 hover:bg-blue-800 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition shadow"
            >
              Restablecer Búsqueda
            </button>
          </div>
        )}
      </section>

      {/* ====================================
          SECCIÓN DE CONTACTO (CTA)
         ==================================== */}
      <section className="py-16 px-6 max-w-7xl mx-auto mb-16">
        <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white rounded-3xl p-10 sm:p-14 text-center shadow-2xl border border-blue-700/50 space-y-6">
          <div className="max-w-2xl mx-auto space-y-3">
            <h3 className="text-3xl sm:text-4xl font-black tracking-tight">
              ¿No encontraste la respuesta que buscabas?
            </h3>
            <p className="text-blue-100 text-base font-medium">
              Nuestro equipo de atención al cliente está disponible para resolver cualquier duda específica.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              href="/contacto"
              className="bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black px-8 py-4 rounded-2xl transition shadow-xl hover:shadow-yellow-400/20 text-base active:scale-95 flex items-center gap-2"
            >
              <MessageCircle size={18} /> Contáctanos
            </Link>
            <Link
              href="/catalogo"
              className="bg-white/10 hover:bg-white/20 text-white font-bold px-8 py-4 rounded-2xl transition border border-white/20 text-base backdrop-blur-md flex items-center gap-2"
            >
              Ver Productos <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
