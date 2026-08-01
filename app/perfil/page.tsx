"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { supabase } from "@/lib/supabase";
import { User, Mail, Phone, MapPin, Save, CheckCircle2, Shield, KeyRound, LogOut, AlertCircle } from "lucide-react";

export default function PerfilPage() {
  const router = useRouter();
  const { user, cliente, loading, signOut, refreshCliente } = useAuth();

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccion, setDireccion] = useState("");
  const [ciudad, setCiudad] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }

    if (cliente) {
      setNombre(cliente.nombre_completo || "");
      setTelefono(cliente.telefono || "");
      setDireccion(cliente.direccion || "");
      setCiudad(cliente.ciudad || "");
    }
  }, [user, cliente, loading, router]);

  if (loading || !user) {
    return (
      <>
        <Navbar />
        <div className="max-w-7xl mx-auto px-6 py-16 text-center text-gray-500">
          Cargando perfil de usuario...
        </div>
      </>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const { error } = await supabase.from("clientes").upsert({
        id: user.id,
        nombre_completo: nombre,
        email: user.email,
        telefono,
        direccion,
        ciudad,
      });

      if (error) throw error;

      await refreshCliente();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      console.error("Error al actualizar perfil:", e);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: "error", text: "Las contraseñas no coinciden." });
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMsg({ type: "error", text: "La contraseña debe tener al menos 6 caracteres." });
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      setPasswordMsg({ type: "success", text: "Contraseña actualizada exitosamente." });
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setShowPasswordForm(false), 2000);
    } catch (err: any) {
      setPasswordMsg({ type: "error", text: err.message || "Error al actualizar la contraseña." });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/login");
  };

  return (
    <>
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 py-12 flex-1 w-full space-y-8">
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-700 text-white font-extrabold rounded-2xl flex items-center justify-center text-2xl shadow-lg">
              {nombre ? nombre.charAt(0).toUpperCase() : "U"}
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900">
                Mi Perfil
              </h1>
              <p className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5">
                <Shield size={14} className="text-blue-700" /> Usuario Autenticado
              </p>
            </div>
          </div>

          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 font-bold px-5 py-2.5 rounded-xl border border-red-200 transition text-sm self-start sm:self-auto"
          >
            <LogOut size={18} /> Cerrar Sesión
          </button>
        </div>

        {/* Formulario de Perfil */}
        <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 space-y-6">
          <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3">
            Información Personal
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Nombre Completo
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-700"
                />
                <User size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Correo Electrónico
              </label>
              <div className="relative">
                <input
                  type="email"
                  disabled
                  value={user.email || ""}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm font-semibold bg-gray-50 text-gray-500 cursor-not-allowed"
                />
                <Mail size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Teléfono de Contacto
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="+56 9 1234 5678"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-700"
                />
                <Phone size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Ciudad / Región
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Santiago"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-700"
                />
                <MapPin size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Dirección de Despacho
              </label>
              <input
                type="text"
                placeholder="Av. Principal 123, Depto 45"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-bold px-8 py-3.5 rounded-xl transition shadow-lg text-base"
            >
              {saved ? (
                <>
                  <CheckCircle2 size={20} /> Datos Guardados
                </>
              ) : (
                <>
                  <Save size={20} /> {saving ? "Guardando..." : "Guardar Cambios"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowPasswordForm(!showPasswordForm)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold px-6 py-3.5 rounded-xl transition text-sm"
            >
              <KeyRound size={18} className="text-blue-700" />
              {showPasswordForm ? "Ocultar Cambio de Contraseña" : "Cambiar Contraseña"}
            </button>
          </div>
        </form>

        {/* Sección / Formulario Cambiar Contraseña */}
        {showPasswordForm && (
          <form onSubmit={handleChangePassword} className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 space-y-4 animate-fade-in">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
              <KeyRound className="text-blue-700" size={22} />
              Actualizar Contraseña
            </h2>

            {passwordMsg && (
              <div className={`p-4 rounded-xl text-sm font-semibold flex items-center gap-2 ${
                passwordMsg.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"
              }`}>
                {passwordMsg.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                <span>{passwordMsg.text}</span>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Nueva Contraseña
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Confirmar Nueva Contraseña
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
            </div>

            <button
              type="submit"
              className="bg-blue-700 hover:bg-blue-800 text-white font-bold px-6 py-3 rounded-xl transition shadow text-sm flex items-center gap-2"
            >
              <KeyRound size={16} /> Actualizar Contraseña
            </button>
          </form>
        )}
      </main>
    </>
  );
}
