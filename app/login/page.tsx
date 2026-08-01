"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { LogIn, Mail, Lock, AlertCircle, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { signIn, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Redirigir si ya inició sesión
  if (user) {
    router.push("/");
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    try {
      setLoading(true);
      const { error } = await signIn(email, password);

      if (error) {
        throw error;
      }

      router.push("/");
    } catch (err: any) {
      console.error("Error al iniciar sesión:", err);
      if (err.message?.toLowerCase().includes("email not confirmed")) {
        setErrorMsg(
          "El correo electrónico requiere confirmación. Para desactivar la confirmación obligatoria en Supabase: Ve a Supabase -> Authentication -> Providers -> Email -> Desactiva 'Confirm email'."
        );
      } else {
        setErrorMsg(err.message || "Credenciales inválidas. Revisa tu correo y contraseña.");
      }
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
              <LogIn size={28} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Iniciar Sesión
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Accede a tu cuenta de LUXORA Global Import.
            </p>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold flex items-center gap-2">
              <AlertCircle size={18} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-extrabold py-4 rounded-2xl transition shadow-lg shadow-blue-600/20 active:scale-[0.98] flex items-center justify-center gap-2 text-base min-h-[44px] mt-2"
            >
              {loading ? "Ingresando..." : "Iniciar Sesión"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="text-center pt-4 border-t border-slate-100 text-xs text-slate-600">
            ¿No tienes una cuenta aún?{" "}
            <Link href="/registro" className="font-extrabold text-blue-600 hover:underline">
              Crear Cuenta
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
