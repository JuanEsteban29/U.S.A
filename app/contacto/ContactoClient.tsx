"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Globe,
  Truck,
  ShieldCheck,
  Star,
  ChevronRight,
  Headphones,
} from "lucide-react";

export default function ContactoClient() {
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    telefono: "",
    asunto: "",
    mensaje: "",
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const validarFormulario = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre es obligatorio.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "El correo electrónico es obligatorio.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Ingresa un correo electrónico válido.";
    }

    if (!formData.telefono.trim()) {
      newErrors.telefono = "El teléfono de contacto es obligatorio.";
    }

    if (!formData.asunto.trim()) {
      newErrors.asunto = "El asunto es obligatorio.";
    }

    if (!formData.mensaje.trim()) {
      newErrors.mensaje = "El mensaje no puede estar vacío.";
    } else if (formData.mensaje.trim().length < 10) {
      newErrors.mensaje = "Por favor escribe un mensaje de al menos 10 caracteres.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);

    if (!validarFormulario()) return;

    try {
      setIsSubmitting(true);
      // Simulación de envío
      await new Promise((resolve) => setTimeout(resolve, 1200));

      setSuccessMsg(
        "¡Gracias por comunicarte con LUXORA Global! Hemos recibido tu mensaje exitosamente y nuestro equipo te responderá a la brevedad."
      );

      // Reset del formulario
      setFormData({
        nombre: "",
        email: "",
        telefono: "",
        asunto: "",
        mensaje: "",
      });
      setErrors({});
    } catch (err) {
      console.error("Error al enviar mensaje:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // WhatsApp pre-llenado
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    "Hola, quisiera consultar información sobre un pedido o proceso de importación con LUXORA Global Import."
  )}`;

  return (
    <main className="bg-slate-50 min-h-screen text-slate-800">
      
      {/* 1. HERO MODERNO CON BREADCRUMB */}
      <section className="bg-gradient-to-r from-blue-950 via-slate-900 to-blue-900 text-white py-16 px-6 relative overflow-hidden border-b border-slate-800">
        <div className="max-w-7xl mx-auto space-y-4 text-center lg:text-left relative z-10">
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center lg:justify-start gap-2 text-xs font-bold text-blue-300 uppercase tracking-widest">
            <Link href="/" className="hover:text-yellow-400 transition">
              Inicio
            </Link>
            <ChevronRight size={14} className="text-slate-400" />
            <span className="text-white">Contacto</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
            Contáctanos
          </h1>

          <p className="text-slate-300 text-base sm:text-lg max-w-2xl">
            Estamos listos para ayudarte con tus importaciones desde Estados Unidos.
          </p>
        </div>
      </section>

      {/* 2. DISEÑO EN DOS COLUMNAS (INFORMACIÓN & WHATSAPP A LA IZQ, FORMULARIO A LA DER) */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          
          {/* COLUMNA IZQUIERDA: INFORMACIÓN DE CONTACTO & TARJETA WHATSAPP (5 Cols) */}
          <div className="lg:col-span-5 space-y-8">
            
            {/* Tarjetas de Información */}
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-200/80 space-y-6">
              <h3 className="text-2xl font-black text-slate-900 border-b border-slate-100 pb-4 flex items-center gap-3">
                <Globe className="text-blue-600" size={24} /> Información Corporativa
              </h3>

              <div className="space-y-6">
                {/* Ubicación */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0 border border-blue-100 shadow-inner">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Ubicación</span>
                    <h4 className="font-extrabold text-slate-900 text-base mt-0.5">Estados Unidos</h4>
                    <p className="text-slate-600 text-xs mt-1 leading-relaxed">
                      Almacén Central & Centro de Distribución Global en EE.UU.
                    </p>
                  </div>
                </div>

                {/* Teléfono */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0 border border-emerald-100 shadow-inner">
                    <Phone size={24} />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Teléfono Corporativo</span>
                    <h4 className="font-extrabold text-slate-900 text-base mt-0.5">+1 (800) 589-6721</h4>
                    <p className="text-slate-600 text-xs mt-1 leading-relaxed">
                      Línea directa de atención al cliente y soporte comercial.
                    </p>
                  </div>
                </div>

                {/* Correo */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center shrink-0 border border-purple-100 shadow-inner">
                    <Mail size={24} />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Correo Electrónico</span>
                    <h4 className="font-extrabold text-slate-900 text-base mt-0.5 truncate">contacto@luxoraglobal.com</h4>
                    <p className="text-slate-600 text-xs mt-1 leading-relaxed truncate">
                      soporte@luxoraglobal.com
                    </p>
                  </div>
                </div>

                {/* Horario */}
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center shrink-0 border border-amber-100 shadow-inner">
                    <Clock size={24} />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Horario de Atención</span>
                    <h4 className="font-extrabold text-slate-900 text-base mt-0.5">Lunes a Viernes</h4>
                    <p className="text-slate-600 text-xs mt-1 leading-relaxed">
                      9:00 AM - 6:00 PM (EST / Hora del Este)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. TARJETA DESTACADA DE WHATSAPP */}
            <div className="bg-slate-900 text-white rounded-3xl p-8 shadow-2xl border border-slate-800 space-y-5 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/10 via-transparent to-transparent pointer-events-none" />

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center shrink-0 border border-emerald-500/30">
                  <MessageCircle size={26} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">¿Necesitas ayuda inmediata?</h3>
                  <p className="text-xs text-slate-300">Chatea directamente con nuestro equipo de atención.</p>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black py-4 px-6 rounded-2xl transition duration-200 shadow-lg shadow-emerald-600/30 text-base active:scale-[0.98]"
                >
                  <MessageCircle size={22} />
                  <span>Hablar por WhatsApp</span>
                </a>
              </div>
            </div>

          </div>

          {/* COLUMNA DERECHA: FORMULARIO MODERNO (7 Cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-12 shadow-xl border border-slate-200/80 space-y-8">
            <div>
              <span className="text-xs font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100">
                Formulario de Contacto
              </span>
              <h2 className="text-3xl font-black text-slate-900 mt-3">Envíanos un Mensaje</h2>
              <p className="text-slate-600 text-sm mt-1">
                Completa el formulario a continuación y un asesor especialista se comunicará contigo.
              </p>
            </div>

            {/* Alerta de Éxito */}
            {successMsg && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-5 rounded-2xl text-sm font-semibold flex items-start gap-3 animate-fade-in">
                <CheckCircle2 size={24} className="shrink-0 text-emerald-600 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid sm:grid-cols-2 gap-6">
                {/* Nombre */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Nombre Completo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Carlos Mendoza"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className={`w-full px-4 py-3.5 rounded-2xl border text-sm font-medium focus:ring-2 outline-none transition ${
                      errors.nombre
                        ? "border-red-500 focus:ring-red-200 bg-red-50/20"
                        : "border-slate-200 focus:ring-blue-500 bg-slate-50 focus:bg-white"
                    }`}
                  />
                  {errors.nombre && (
                    <p className="text-xs text-red-600 mt-1 flex items-center gap-1 font-semibold">
                      <AlertCircle size={14} /> {errors.nombre}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Correo Electrónico <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    placeholder="carlos@ejemplo.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className={`w-full px-4 py-3.5 rounded-2xl border text-sm font-medium focus:ring-2 outline-none transition ${
                      errors.email
                        ? "border-red-500 focus:ring-red-200 bg-red-50/20"
                        : "border-slate-200 focus:ring-blue-500 bg-slate-50 focus:bg-white"
                    }`}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600 mt-1 flex items-center gap-1 font-semibold">
                      <AlertCircle size={14} /> {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                {/* Teléfono */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Teléfono <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={formData.telefono}
                    onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                    className={`w-full px-4 py-3.5 rounded-2xl border text-sm font-medium focus:ring-2 outline-none transition ${
                      errors.telefono
                        ? "border-red-500 focus:ring-red-200 bg-red-50/20"
                        : "border-slate-200 focus:ring-blue-500 bg-slate-50 focus:bg-white"
                    }`}
                  />
                  {errors.telefono && (
                    <p className="text-xs text-red-600 mt-1 flex items-center gap-1 font-semibold">
                      <AlertCircle size={14} /> {errors.telefono}
                    </p>
                  )}
                </div>

                {/* Asunto */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Asunto <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Consulta de importaciones o pedido"
                    value={formData.asunto}
                    onChange={(e) => setFormData({ ...formData, asunto: e.target.value })}
                    className={`w-full px-4 py-3.5 rounded-2xl border text-sm font-medium focus:ring-2 outline-none transition ${
                      errors.asunto
                        ? "border-red-500 focus:ring-red-200 bg-red-50/20"
                        : "border-slate-200 focus:ring-blue-500 bg-slate-50 focus:bg-white"
                    }`}
                  />
                  {errors.asunto && (
                    <p className="text-xs text-red-600 mt-1 flex items-center gap-1 font-semibold">
                      <AlertCircle size={14} /> {errors.asunto}
                    </p>
                  )}
                </div>
              </div>

              {/* Mensaje */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Mensaje <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={5}
                  placeholder="Escribe tu mensaje en detalle..."
                  value={formData.mensaje}
                  onChange={(e) => setFormData({ ...formData, mensaje: e.target.value })}
                  className={`w-full p-4 rounded-2xl border text-sm font-medium focus:ring-2 outline-none transition ${
                    errors.mensaje
                      ? "border-red-500 focus:ring-red-200 bg-red-50/20"
                      : "border-slate-200 focus:ring-blue-500 bg-slate-50 focus:bg-white"
                  }`}
                />
                {errors.mensaje && (
                  <p className="text-xs text-red-600 mt-1 flex items-center gap-1 font-semibold">
                    <AlertCircle size={14} /> {errors.mensaje}
                  </p>
                )}
              </div>

              {/* 3. BOTÓN AMARILLO: ENVIAR MENSAJE */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-black py-4.5 rounded-2xl transition duration-200 shadow-xl shadow-yellow-400/20 active:scale-[0.98] text-base flex items-center justify-center gap-3"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-slate-950" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Enviando Mensaje...
                  </span>
                ) : (
                  <>
                    <Send size={20} />
                    <span>Enviar mensaje</span>
                  </>
                )}
              </button>

            </form>
          </div>

        </div>
      </section>

      {/* 5. MAPA DE UBICACIÓN EN ESTADOS UNIDOS */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-200/80 space-y-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
            <div>
              <span className="text-xs font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100">
                Sede Central
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 flex items-center gap-2">
                <MapPin className="text-blue-600" size={26} /> Ubicación General en Estados Unidos
              </h3>
            </div>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-4 py-2 rounded-xl">
              Almacén & Distribución EE.UU.
            </span>
          </div>

          <div className="w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-slate-200 shadow-inner relative">
            <iframe
              title="Ubicación de LUXORA Global Import en EE.UU."
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3592.518621124619!2d-80.1917902!3d25.7616801!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x88d9b0a20ec8c111%3A0xff9a3a01dd16857a!2sMiami%2C%20FL%2C%20USA!5e0!3m2!1ses!2scl!4v1700000000000!5m2!1ses!2scl"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* 6. BENEFICIOS (4 TARJETAS INFERIORES) */}
      <section className="bg-white py-20 px-6 border-t border-slate-200">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <span className="text-xs font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100">
              Garantía & Respaldo
            </span>
            <h2 className="text-3xl font-black text-slate-900">
              ¿Por qué confiar en LUXORA?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            
            {/* Tarjeta 1: Envíos nacionales */}
            <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition duration-300 text-center space-y-4">
              <div className="w-14 h-14 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                <Truck size={28} />
              </div>
              <h3 className="font-extrabold text-lg text-slate-900">Envíos nacionales</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Despachos garantizados a todo el país con seguimiento en línea.
              </p>
            </div>

            {/* Tarjeta 2: Productos importados */}
            <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition duration-300 text-center space-y-4">
              <div className="w-14 h-14 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                <Globe size={28} />
              </div>
              <h3 className="font-extrabold text-lg text-slate-900">Productos importados</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                100% Calidad directa e importación certificada desde Estados Unidos.
              </p>
            </div>

            {/* Tarjeta 3: Atención personalizada */}
            <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition duration-300 text-center space-y-4">
              <div className="w-14 h-14 bg-purple-100 text-purple-700 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                <Headphones size={28} />
              </div>
              <h3 className="font-extrabold text-lg text-slate-900">Atención personalizada</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Asesoría directa y dedicada para tu negocio en cada compra.
              </p>
            </div>

            {/* Tarjeta 4: Calidad garantizada */}
            <div className="bg-slate-50 rounded-3xl p-8 border border-slate-200/80 shadow-md hover:shadow-xl hover:-translate-y-1 transition duration-300 text-center space-y-4">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                <Star size={28} className="fill-emerald-700" />
              </div>
              <h3 className="font-extrabold text-lg text-slate-900">Calidad garantizada</h3>
              <p className="text-slate-500 text-xs leading-relaxed">
                Respaldo total en cada orden con estándares de excelencia.
              </p>
            </div>

          </div>

        </div>
      </section>

    </main>
  );
}
