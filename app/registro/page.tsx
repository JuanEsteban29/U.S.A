"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { UserPlus, Mail, Lock, User as UserIcon, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";

export default function RegistroPage() {
  const router = useRouter();
  const { signUp, user } = useAuth();

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState(false);

  // Redirigir si ya está autenticado
  if (user && !successMsg) {
    router.push("/");
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password !== confirmPassword) {
      setErrorMsg("Las contraseñas no coinciden.");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    try {
      setLoading(true);
      const { error } = await signUp(nombre, email, password);

      if (error) {
        throw error;
      }

      setSuccessMsg(true);
      setTimeout(() => {
        router.push("/");
      }, 2000);
    } catch (err: any) {
      console.error("Error al registrarse:", err);
      setErrorMsg(err.message || "No se pudo completar el registro. Intenta nuevamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="max-w-md mx-auto px-4 sm:px-6 py-12 sm:py-16 flex-1 w-full">
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-100 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <UserPlus size={28} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Crear Cuenta
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Regístrate en LUXORA Global Import para gestionar tus pedidos.
            </p>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2">
              <AlertCircle size={18} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg ? (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-6 rounded-2xl text-center space-y-3">
              <CheckCircle2 size={40} className="mx-auto text-emerald-600 animate-bounce" />
              <h3 className="text-xl font-bold">¡Registro Exitoso!</h3>
              <p className="text-xs text-emerald-700">
                Tu cuenta y perfil de cliente han sido creados correctamente. Redirigiendo...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nombre Completo
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Ej: Juan Pérez"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 text-base sm:text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition bg-slate-50 focus:bg-white min-h-[44px]"
                  />
                  <UserIcon size={18} className="absolute left-4 top-4 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Correo Electrónico
                </label>
                <div className="relative">
                  <input
                    type="email"
                    inputMode="email"
                    required
                    placeholder="juan@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 text-base sm:text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition bg-slate-50 focus:bg-white min-h-[44px]"
                  />
                  <Mail size={18} className="absolute left-4 top-4 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Contraseña
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 text-base sm:text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition bg-slate-50 focus:bg-white min-h-[44px]"
                  />
                  <Lock size={18} className="absolute left-4 top-4 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Confirmar Contraseña
                </label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 text-base sm:text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition bg-slate-50 focus:bg-white min-h-[44px]"
                  />
                  <Lock size={18} className="absolute left-4 top-4 text-slate-400" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-extrabold py-4 rounded-2xl transition shadow-lg shadow-blue-600/20 active:scale-[0.98] flex items-center justify-center gap-2 text-base min-h-[44px] mt-2"
              >
                {loading ? "Registrando..." : "Registrar Cuenta"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>
          )}

          <div className="text-center pt-4 border-t border-slate-100 text-xs text-slate-600">
            ¿Ya tienes una cuenta?{" "}
            <Link href="/login" className="font-extrabold text-blue-600 hover:underline">
              Iniciar Sesión
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
