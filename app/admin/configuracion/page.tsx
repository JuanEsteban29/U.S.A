"use client";

import { useState } from "react";
import { Settings, Database, Save, CheckCircle2, Key, Globe, Shield } from "lucide-react";
import { STORE_CONFIG } from "@/app/config/storeConfig";

export default function AdminConfiguracionPage() {
  const [saved, setSaved] = useState(false);

  const [config, setConfig] = useState({
    nombreTienda: STORE_CONFIG.nombreTienda,
    whatsappNumber: STORE_CONFIG.whatsappNumber,
    emailSoporte: STORE_CONFIG.emailSoporte,
    supabaseUrl: "https://your-project.supabase.co",
    supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
          <Settings className="text-blue-600" size={32} />
          Configuración del Sistema
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Parámetros globales de la tienda y conexión de Base de Datos.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Datos de la Tienda */}
        <div className="bg-white rounded-3xl p-8 shadow-md border border-slate-100 space-y-6">
          <h2 className="text-xl font-extrabold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <Globe className="text-blue-600" size={20} /> Información General de la Tienda
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Nombre de la Tienda
              </label>
              <input
                type="text"
                value={config.nombreTienda}
                onChange={(e) => setConfig({ ...config, nombreTienda: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Teléfono WhatsApp Oficial
              </label>
              <input
                type="text"
                value={config.whatsappNumber}
                onChange={(e) => setConfig({ ...config, whatsappNumber: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email de Soporte
              </label>
              <input
                type="email"
                value={config.emailSoporte}
                onChange={(e) => setConfig({ ...config, emailSoporte: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Conexión Supabase (Estructura Preparada) */}
        <div className="bg-white rounded-3xl p-8 shadow-md border border-slate-100 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Database className="text-emerald-600" size={20} /> Conexión con Supabase Database
            </h2>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200">
              Arquitectura Lista
            </span>
          </div>

          <p className="text-xs text-slate-500">
            Los datos de la interfaz están abstraídos mediante adaptadores asíncronos en <code className="bg-slate-100 px-2 py-0.5 rounded font-mono text-slate-800">app/lib/adminData.ts</code>. Ingresa tus credenciales para conectar las tablas de Supabase cuando lo desees.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                SUPABASE_URL
              </label>
              <input
                type="text"
                value={config.supabaseUrl}
                onChange={(e) => setConfig({ ...config, supabaseUrl: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 font-mono text-xs outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                SUPABASE_ANON_KEY
              </label>
              <input
                type="password"
                value={config.supabaseAnonKey}
                onChange={(e) => setConfig({ ...config, supabaseAnonKey: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 font-mono text-xs outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-8 py-4 rounded-2xl transition shadow-lg shadow-blue-500/30 text-base"
        >
          {saved ? (
            <>
              <CheckCircle2 size={20} /> Configuración Guardada
            </>
          ) : (
            <>
              <Save size={20} /> Guardar Cambios
            </>
          )}
        </button>
      </form>
    </div>
  );
}
