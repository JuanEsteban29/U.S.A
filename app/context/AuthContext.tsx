"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export type ClienteProfile = {
  id: string;
  nombre_completo: string;
  email: string;
  telefono?: string;
  direccion?: string;
  ciudad?: string;
  estado_provincia?: string;
  codigo_postal?: string;
  rol?: "cliente" | "admin";
};

type AuthContextType = {
  user: User | null;
  cliente: ClienteProfile | null;
  rol: "cliente" | "admin";
  isAdmin: boolean;
  isClient: boolean;
  loading: boolean;
  signUp: (nombre: string, email: string, password: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  refreshCliente: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cliente, setCliente] = useState<ClienteProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Cargar datos del cliente correspondiente al email / ID del usuario
  async function fetchClienteProfile(authUser: User) {
    try {
      const { data, error } = await supabase
        .from("clientes")
        .select("*")
        .eq("email", authUser.email)
        .single();

      if (data && !error) {
        setCliente({
          ...data,
          rol: data.rol === "admin" ? "admin" : "cliente",
        });
      } else {
        setCliente({
          id: authUser.id,
          nombre_completo: authUser.user_metadata?.nombre || authUser.email?.split("@")[0] || "Usuario",
          email: authUser.email || "",
          rol: "cliente",
        });
      }
    } catch (e) {
      console.error("Error al cargar perfil de cliente:", e);
      setCliente({
        id: authUser.id,
        nombre_completo: authUser.user_metadata?.nombre || authUser.email?.split("@")[0] || "Usuario",
        email: authUser.email || "",
        rol: "cliente",
      });
    }
  }

  // Escuchar sesión activa de Supabase Auth
  useEffect(() => {
    async function initSession() {
      try {
        setLoading(true);
        const { data: { session } } = await supabase.auth.getSession();

        if (session?.user) {
          setUser(session.user);
          await fetchClienteProfile(session.user);
        } else {
          setUser(null);
          setCliente(null);
        }
      } catch (e) {
        console.error("Error iniciando sesión de Supabase Auth:", e);
      } finally {
        setLoading(false);
      }
    }

    initSession();

    // Suscripción a cambios de autenticación
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          setUser(session.user);
          await fetchClienteProfile(session.user);
        } else {
          setUser(null);
          setCliente(null);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const refreshCliente = async () => {
    if (user) {
      await fetchClienteProfile(user);
    }
  };

  // Registro de usuario en Supabase Auth y creación automática con rol = 'cliente'
  const signUp = async (nombre: string, email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nombre,
          },
        },
      });

      if (error) return { error };

      if (data.user) {
        // Crear registro explícito en la tabla `clientes` con rol por defecto 'cliente'
        const { error: clienteError } = await supabase.from("clientes").upsert({
          id: data.user.id,
          nombre_completo: nombre,
          email: email,
          rol: "cliente",
        });

        if (clienteError) {
          console.error("Error registrando fila en clientes:", clienteError);
        }

        // Auto-iniciar sesión inmediatamente si la confirmación de email está deshabilitada en Supabase
        if (!data.session) {
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (!signInError && signInData.user) {
            setUser(signInData.user);
            await fetchClienteProfile(signInData.user);
          }
        } else {
          setUser(data.user);
          await fetchClienteProfile(data.user);
        }
      }

      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  // Inicio de sesión
  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) return { error };

      if (data.user) {
        setUser(data.user);
        await fetchClienteProfile(data.user);
      }

      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  };

  // Cierre de sesión
  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setCliente(null);
    } catch (e) {
      console.error("Error al cerrar sesión:", e);
    }
  };

  const rol = cliente?.rol || "cliente";
  const isAdmin = rol === "admin";
  const isClient = rol === "cliente";

  return (
    <AuthContext.Provider
      value={{
        user,
        cliente,
        rol,
        isAdmin,
        isClient,
        loading,
        signUp,
        signIn,
        signOut,
        refreshCliente,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
}
