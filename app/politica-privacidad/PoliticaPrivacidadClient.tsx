"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  FileText,
  Database,
  Lock,
  Cookie,
  Users,
  UserCheck,
  Clock,
  RefreshCw,
  Mail,
  ChevronRight,
  MessageSquare,
  ArrowUpRight,
} from "lucide-react";

// Lista de Secciones para Navegación Rápida
const seccionesPolitica = [
  { id: "seccion-1", titulo: "1. Información que recopilamos", icono: Database },
  { id: "seccion-2", titulo: "2. Cómo utilizamos la información", icono: FileText },
  { id: "seccion-3", titulo: "3. Protección de datos", icono: Lock },
  { id: "seccion-4", titulo: "4. Uso de Cookies", icono: Cookie },
  { id: "seccion-5", titulo: "5. Compartir con terceros", icono: Users },
  { id: "seccion-6", titulo: "6. Derechos del usuario", icono: UserCheck },
  { id: "seccion-7", titulo: "7. Conservación de datos", icono: Clock },
  { id: "seccion-8", titulo: "8. Cambios en esta política", icono: RefreshCw },
  { id: "seccion-9", titulo: "9. Información de contacto", icono: Mail },
];

export default function PoliticaPrivacidadClient() {
  const [seccionActiva, setSeccionActiva] = useState("seccion-1");

  const scrollToSection = (id: string) => {
    setSeccionActiva(id);
    const element = document.getElementById(id);
    if (element) {
      const offset = 120;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  return (
    <main className="bg-slate-50 min-h-screen text-slate-800">
      {/* ====================================
          HERO BANNER
         ==================================== */}
      <section className="relative bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white py-20 px-6 text-center overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 bg-blue-800/60 border border-blue-700/80 px-4 py-1.5 rounded-full text-xs font-bold text-yellow-400 uppercase tracking-widest backdrop-blur-sm">
            <ShieldCheck size={16} className="text-emerald-400" />
            <span>Protección de Datos & Privacidad</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Política de <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-500">Privacidad</span>
          </h1>

          <p className="text-blue-100 text-lg sm:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
            Conoce cómo recopilamos, utilizamos, almacenamos y resguardamos tu información personal en LUXORA Global Import.
          </p>

          <div className="pt-2 text-xs font-bold text-blue-200 inline-block bg-white/10 px-4 py-2 rounded-xl backdrop-blur-md border border-white/10">
            Última actualización: 31 de Julio de 2026
          </div>
        </div>
      </section>

      {/* ====================================
          CONTENIDO & SIDEBAR NAVEGABLE
         ==================================== */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid lg:grid-cols-12 gap-12 items-start">

          {/* SIDEBAR NAVEGACIÓN RÁPIDA (4 COLS EN DESKTOP) */}
          <aside className="lg:col-span-4 hidden lg:block sticky top-28 space-y-4">
            <div className="bg-white rounded-3xl p-6 shadow-xl border border-slate-100 space-y-4">
              <h3 className="font-extrabold text-slate-900 text-sm uppercase tracking-wider border-b border-slate-100 pb-3 flex items-center gap-2">
                <FileText size={18} className="text-blue-600" /> Índice de Secciones
              </h3>

              <nav className="space-y-1.5">
                {seccionesPolitica.map((sec) => {
                  const IconComp = sec.icono;
                  const esActiva = seccionActiva === sec.id;
                  return (
                    <button
                      key={sec.id}
                      onClick={() => scrollToSection(sec.id)}
                      className={`w-full text-left flex items-center justify-between p-3 rounded-2xl text-xs font-bold transition ${
                        esActiva
                          ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <IconComp size={16} className={esActiva ? "text-yellow-400" : "text-blue-600"} />
                        <span className="truncate">{sec.titulo}</span>
                      </div>
                      <ChevronRight size={14} className={esActiva ? "text-white" : "text-slate-400"} />
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* CUERPO PRINCIPAL DE 9 SECCIONES (8 COLS EN DESKTOP) */}
          <div className="lg:col-span-8 space-y-12">

            {/* SECCIÓN 1 */}
            <div id="seccion-1" className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-100 space-y-4 scroll-mt-28">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold">
                  1
                </div>
                <h2 className="text-2xl font-black text-slate-900">Información que Recopilamos</h2>
              </div>
              <div className="text-slate-600 text-sm leading-relaxed space-y-3">
                <p>
                  En <strong>LUXORA Global Import</strong>, recabamos información estrictamente necesaria para garantizar una experiencia de compra eficiente y segura:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-slate-700">
                  <li><strong>Datos de Identificación Personal:</strong> Nombre completo, correo electrónico, número de teléfono y cédula de identidad cuando sea requerida para aduanas o facturación.</li>
                  <li><strong>Datos de Entrega y Despacho:</strong> Dirección física de envío, ciudad, región, código postal e instrucciones de entrega.</li>
                  <li><strong>Datos de Navegación y Dispositivo:</strong> Dirección IP, tipo de navegador, páginas visitadas y datos analíticos anónimos.</li>
                </ul>
              </div>
            </div>

            {/* SECCIÓN 2 */}
            <div id="seccion-2" className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-100 space-y-4 scroll-mt-28">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold">
                  2
                </div>
                <h2 className="text-2xl font-black text-slate-900">Cómo Utilizamos la Información</h2>
              </div>
              <div className="text-slate-600 text-sm leading-relaxed space-y-3">
                <p>La información recopilada se utiliza exclusivamente para los siguientes fines:</p>
                <ul className="list-disc pl-5 space-y-1 text-slate-700">
                  <li>Procesar, preparar y coordinar el despacho de tus pedidos.</li>
                  <li>Generar boletas y comprobantes de compra oficiales.</li>
                  <li>Enviar actualizaciones sobre el estado del envío mediante correo electrónico o SMS.</li>
                  <li>Brindar soporte al cliente y resolver solicitudes de garantía o cambio.</li>
                  <li>Enviar promociones y novedades cuando hayas otorgado tu consentimiento explícito.</li>
                </ul>
              </div>
            </div>

            {/* SECCIÓN 3 */}
            <div id="seccion-3" className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-100 space-y-4 scroll-mt-28">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center font-bold">
                  3
                </div>
                <h2 className="text-2xl font-black text-slate-900">Protección de Datos y Seguridad</h2>
              </div>
              <div className="text-slate-600 text-sm leading-relaxed space-y-3">
                <p>
                  Implementamos altos estándares de seguridad física, técnica y administrativa para proteger tu información personal contra acceso no autorizado, alteración o divulgación:
                </p>
                <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
                  <p className="font-bold flex items-center gap-2">
                    <Lock size={16} className="text-emerald-600" /> Cifrado SSL y Pasarelas Certificadas
                  </p>
                  <p>
                    Todas las transacciones financieras se realizan de forma encriptada mediante la pasarela segura de Stripe. LUXORA jamás almacena datos bancarios completos ni códigos CVV en nuestros servidores.
                  </p>
                </div>
              </div>
            </div>

            {/* SECCIÓN 4 */}
            <div id="seccion-4" className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-100 space-y-4 scroll-mt-28">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center font-bold">
                  4
                </div>
                <h2 className="text-2xl font-black text-slate-900">Uso de Cookies y Tecnologías Similares</h2>
              </div>
              <div className="text-slate-600 text-sm leading-relaxed space-y-3">
                <p>
                  Utilizamos cookies esenciales y analíticas para hacer posible el funcionamiento del carrito de compras, recordar tus preferencias de sesión y optimizar el rendimiento del sitio.
                </p>
                <p>
                  Puedes desactivar las cookies en la configuración de tu navegador; sin embargo, ten en cuenta que algunas funcionalidades del e-commerce podrían verse afectadas.
                </p>
              </div>
            </div>

            {/* SECCIÓN 5 */}
            <div id="seccion-5" className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-100 space-y-4 scroll-mt-28">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center font-bold">
                  5
                </div>
                <h2 className="text-2xl font-black text-slate-900">Compartir Información con Terceros</h2>
              </div>
              <div className="text-slate-600 text-sm leading-relaxed space-y-3">
                <p>
                  No vendemos ni comercializamos tus datos personales a terceros. Únicamente compartimos datos con proveedores de servicios confiables indispensables para completar tu compra:
                </p>
                <ul className="list-disc pl-5 space-y-1 text-slate-700">
                  <li><strong>Empresas de Logística y Correos:</strong> Para hacer posible la entrega física de tu pedido.</li>
                  <li><strong>Pasarelas de Pago Cifradas (Stripe):</strong> Para procesar cobros de forma segura.</li>
                  <li><strong>Autoridades Gubernamentales:</strong> Solo bajo requerimiento judicial legalmente válido.</li>
                </ul>
              </div>
            </div>

            {/* SECCIÓN 6 */}
            <div id="seccion-6" className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-100 space-y-4 scroll-mt-28">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold">
                  6
                </div>
                <h2 className="text-2xl font-black text-slate-900">Derechos del Usuario</h2>
              </div>
              <div className="text-slate-600 text-sm leading-relaxed space-y-3">
                <p>Como titular de tus datos personales, tienes derecho a:</p>
                <ul className="list-disc pl-5 space-y-1 text-slate-700">
                  <li><strong>Acceder:</strong> Solicitar una copia de la información personal que conservamos.</li>
                  <li><strong>Rectificar:</strong> Corregir datos inexactos o desactualizados en tu perfil.</li>
                  <li><strong>Eliminar:</strong> Solicitar la supresión definitiva de tus datos personales de nuestros registros.</li>
                  <li><strong>Oposición:</strong> Cancelar en cualquier momento la suscripción a boletines promocionales.</li>
                </ul>
              </div>
            </div>

            {/* SECCIÓN 7 */}
            <div id="seccion-7" className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-100 space-y-4 scroll-mt-28">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-slate-100 text-slate-700 rounded-xl flex items-center justify-center font-bold">
                  7
                </div>
                <h2 className="text-2xl font-black text-slate-900">Conservación de Datos</h2>
              </div>
              <div className="text-slate-600 text-sm leading-relaxed space-y-3">
                <p>
                  Conservaremos tu información personal durante el tiempo estrictamente necesario para cumplir con los fines descritos en esta política o según lo exijan las leyes fiscales y contables vigentes en el país de operación.
                </p>
              </div>
            </div>

            {/* SECCIÓN 8 */}
            <div id="seccion-8" className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-100 space-y-4 scroll-mt-28">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center font-bold">
                  8
                </div>
                <h2 className="text-2xl font-black text-slate-900">Cambios en esta Política</h2>
              </div>
              <div className="text-slate-600 text-sm leading-relaxed space-y-3">
                <p>
                  LUXORA Global Import se reserva el derecho de actualizar esta Política de Privacidad para reflejar cambios normativos o de servicio. Publicaremos cualquier modificación en esta página indicando la fecha de última revisión.
                </p>
              </div>
            </div>

            {/* SECCIÓN 9 */}
            <div id="seccion-9" className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-100 space-y-4 scroll-mt-28">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold">
                  9
                </div>
                <h2 className="text-2xl font-black text-slate-900">Información de Contacto de Privacidad</h2>
              </div>
              <div className="text-slate-600 text-sm leading-relaxed space-y-3">
                <p>
                  Si tienes dudas, consultas o deseas ejercer tus derechos sobre tu información personal, puedes escribir directamente a nuestro oficial de privacidad:
                </p>
                <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 font-medium text-slate-800 space-y-1 text-xs">
                  <p><strong>Oficina de Privacidad & Protección de Datos</strong></p>
                  <p>Correo de privacidad: <a href="mailto:privacidad@luxoraglobal.com" className="text-blue-700 underline font-bold">privacidad@luxoraglobal.com</a></p>
                  <p>Dirección: Av. Providencia 1234, Oficina 502, Santiago, Chile.</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ====================================
          LLAMADO A LA ACCIÓN (CTA)
         ==================================== */}
      <section className="py-16 px-6 max-w-7xl mx-auto mb-16">
        <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white rounded-3xl p-10 sm:p-14 text-center shadow-2xl border border-blue-700/50 space-y-6">
          <div className="max-w-2xl mx-auto space-y-3">
            <h3 className="text-3xl sm:text-4xl font-black tracking-tight">
              ¿Tienes dudas sobre nuestra política de privacidad?
            </h3>
            <p className="text-blue-100 text-base font-medium">
              Nuestro equipo de soporte al cliente está disponible para ayudarte con cualquier inquietud.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              href="/contacto"
              className="bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-black px-8 py-4 rounded-2xl transition shadow-xl hover:shadow-yellow-400/20 text-base active:scale-95 flex items-center gap-2"
            >
              <MessageSquare size={18} /> Contáctanos Directamente
            </Link>
            <Link
              href="/preguntas-frecuentes"
              className="bg-white/10 hover:bg-white/20 text-white font-bold px-8 py-4 rounded-2xl transition border border-white/20 text-base backdrop-blur-md flex items-center gap-2"
            >
              Ver Preguntas Frecuentes <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
