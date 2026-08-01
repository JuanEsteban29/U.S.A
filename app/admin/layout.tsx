import type { Metadata } from "next";
import AdminSidebar from "@/app/components/admin/AdminSidebar";
import AdminHeader from "@/app/components/admin/AdminHeader";
import AdminAuthGuard from "@/app/components/admin/AdminAuthGuard";

export const metadata: Metadata = {
  title: "LUXORA Admin - Dashboard de Gestión",
  description: "Panel de control profesional para Luxora Global Import",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminAuthGuard>
      <div className="flex min-h-screen bg-slate-100 font-sans antialiased text-slate-800">
        {/* Sidebar de Navegación */}
        <AdminSidebar />

        {/* Contenedor Principal */}
        <div className="flex-1 flex flex-col min-w-0">
          <AdminHeader />
          <main className="p-4 sm:p-8 flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
    </AdminAuthGuard>
  );
}
