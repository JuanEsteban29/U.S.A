"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { AdminCategory, CategoriaFormInput } from "@/app/types/admin";
import {
  Tags,
  Plus,
  Search,
  Edit,
  Trash2,
  Power,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  X,
  Layers,
  Award,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

export default function AdminCategoriasPage() {
  const [categorias, setCategorias] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filtros, Búsqueda y Paginación
  const [busqueda, setBusqueda] = useState("");
  const [orden, setOrden] = useState<"nombre_asc" | "nombre_desc" | "recientes" | "antiguos">("nombre_asc");
  const [paginaActual, setPaginaActual] = useState(1);
  const itemsPorPagina = 8;

  // Modales
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoriaEditar, setCategoriaEditar] = useState<AdminCategory | null>(null);
  const [categoriaEliminar, setCategoriaEliminar] = useState<AdminCategory | null>(null);

  // Estado de Alerta de Bloqueo por Productos Asociados
  const [bloqueoEliminacion, setBloqueoEliminacion] = useState<{
    nombreCategoria: string;
    cantProductos: number;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Formulario Data
  const [formData, setFormData] = useState<CategoriaFormInput>({
    nombre: "",
    descripcion: "",
    imagen: "/images/laptop.png",
    estado: "Activa",
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Cargar Categorías y Conteo Real de Productos asociados desde Supabase
  const fetchCategorias = async () => {
    try {
      setLoading(true);
      const { data: catsData, error: catsError } = await supabase
        .from("categorias")
        .select("*")
        .order("created_at", { ascending: false });

      if (catsError) throw catsError;

      const { data: prodsData } = await supabase
        .from("productos")
        .select("id, categoria, categoria_id");

      if (catsData) {
        const mapeadas: AdminCategory[] = catsData.map((c: any) => {
          // Contar productos asociados por id o por nombre de categoría
          const cantProds = (prodsData || []).filter(
            (p: any) =>
              p.categoria_id === c.id ||
              (p.categoria && p.categoria.toLowerCase() === c.nombre.toLowerCase())
          ).length;

          return {
            id: c.id,
            nombre: c.nombre,
            slug: c.slug || c.nombre.toLowerCase().trim().replace(/\s+/g, "-"),
            descripcion: c.descripcion || "",
            imagen: c.imagen || "/images/laptop.png",
            totalProductos: cantProds,
            estado: c.estado === "Inactiva" ? "Inactiva" : "Activa",
            created_at: c.created_at || new Date().toISOString(),
          };
        });

        setCategorias(mapeadas);
      }
    } catch (err) {
      console.error("Error al cargar categorías:", err);
      showToast("Error al cargar categorías de Supabase");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategorias();
  }, []);

  // Estadísticas Calculadas
  const totalCategorias = categorias.length;
  const categoriasActivas = categorias.filter((c) => c.estado === "Activa").length;
  const categoriasInactivas = categorias.filter((c) => c.estado === "Inactiva").length;

  const categoriaMasProductos = useMemo(() => {
    if (categorias.length === 0) return null;
    return [...categorias].sort((a, b) => b.totalProductos - a.totalProductos)[0];
  }, [categorias]);

  // Filtrado y Ordenamiento
  const categoriasFiltradas = useMemo(() => {
    let res = [...categorias];

    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      res = res.filter((c) => c.nombre.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q));
    }

    if (orden === "nombre_asc") {
      res.sort((a, b) => a.nombre.localeCompare(b.nombre));
    } else if (orden === "nombre_desc") {
      res.sort((a, b) => b.nombre.localeCompare(a.nombre));
    } else if (orden === "recientes") {
      res.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
    } else if (orden === "antiguos") {
      res.sort((a, b) => new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime());
    }

    return res;
  }, [categorias, busqueda, orden]);

  // Paginación
  const totalPaginas = Math.ceil(categoriasFiltradas.length / itemsPorPagina) || 1;
  const categoriasPaginadas = useMemo(() => {
    const inicio = (paginaActual - 1) * itemsPorPagina;
    return categoriasFiltradas.slice(inicio, inicio + itemsPorPagina);
  }, [categoriasFiltradas, paginaActual]);

  // Activar / Desactivar Categoría
  const handleToggleEstado = async (cat: AdminCategory) => {
    const nuevoEstado = cat.estado === "Inactiva" ? "Activa" : "Inactiva";
    try {
      const { error } = await supabase
        .from("categorias")
        .update({ estado: nuevoEstado })
        .eq("id", cat.id);

      if (error) throw error;

      setCategorias((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, estado: nuevoEstado } : c))
      );
      showToast(`Categoría ${nuevoEstado === "Activa" ? "activada" : "desactivada"}`);
    } catch (e) {
      console.error("Error al cambiar estado:", e);
      showToast("Error al modificar estado en Supabase");
    }
  };

  // Abrir Modal Crear
  const handleAbrirCrear = () => {
    setCategoriaEditar(null);
    setFormData({
      nombre: "",
      descripcion: "",
      imagen: "/images/laptop.png",
      estado: "Activa",
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Abrir Modal Editar
  const handleAbrirEditar = (cat: AdminCategory) => {
    setCategoriaEditar(cat);
    setFormData({
      nombre: cat.nombre,
      descripcion: cat.descripcion || "",
      imagen: cat.imagen,
      estado: cat.estado,
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Validar Formulario y Unicidad de Nombre
  const validarForm = async (): Promise<boolean> => {
    const errs: Record<string, string> = {};
    const nombreClean = formData.nombre.trim();

    if (!nombreClean) {
      errs.nombre = "El nombre de la categoría es obligatorio";
    } else {
      // Verificar si el nombre está repetido en Supabase
      const duplicado = categorias.find(
        (c) =>
          c.nombre.toLowerCase() === nombreClean.toLowerCase() &&
          (!categoriaEditar || c.id !== categoriaEditar.id)
      );

      if (duplicado) {
        errs.nombre = `La categoría "${nombreClean}" ya existe. Elige otro nombre.`;
      }
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Guardar (Crear o Editar)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const esValido = await validarForm();
    if (!esValido) return;

    try {
      setIsSubmitting(true);
      const nombreClean = formData.nombre.trim();
      const slugClean = nombreClean.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

      const payload = {
        nombre: nombreClean,
        slug: slugClean,
        descripcion: formData.descripcion.trim() || null,
        imagen: formData.imagen.trim() || "/images/laptop.png",
        estado: formData.estado,
      };

      if (categoriaEditar) {
        const { error } = await supabase
          .from("categorias")
          .update(payload)
          .eq("id", categoriaEditar.id);

        if (error) throw error;
        showToast("¡Categoría actualizada correctamente!");
      } else {
        const { error } = await supabase
          .from("categorias")
          .insert(payload);

        if (error) throw error;
        showToast("¡Categoría creada exitosamente!");
      }

      setIsModalOpen(false);
      await fetchCategorias();
    } catch (err: any) {
      console.error("Error al guardar categoría:", err);
      showToast(err.message || "Error al guardar en Supabase");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Intentar Eliminar Categoría (con Verificación Previa de Productos)
  const handleIntentarEliminar = (cat: AdminCategory) => {
    if (cat.totalProductos > 0) {
      // BLOQUEAR ELIMINACIÓN
      setBloqueoEliminacion({
        nombreCategoria: cat.nombre,
        cantProductos: cat.totalProductos,
      });
    } else {
      // PERMITIR CONFIRMACIÓN
      setCategoriaEliminar(cat);
    }
  };

  // Ejecutar Eliminar en Supabase
  const handleConfirmarEliminar = async () => {
    if (!categoriaEliminar) return;
    try {
      setIsSubmitting(true);
      const { error } = await supabase
        .from("categorias")
        .delete()
        .eq("id", categoriaEliminar.id);

      if (error) throw error;

      setCategoriaEliminar(null);
      await fetchCategorias();
      showToast("Categoría eliminada de Supabase");
    } catch (err) {
      console.error("Error al eliminar categoría:", err);
      showToast("No se pudo eliminar la categoría");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Toast Notificación */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white font-bold text-sm px-6 py-3.5 rounded-2xl shadow-2xl z-50 flex items-center gap-3 animate-fade-in border border-slate-700">
          <CheckCircle2 size={18} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Encabezado Sección */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Tags className="text-blue-600" size={32} />
            Gestión de Categorías ({totalCategorias})
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Administración completa de taxonomía e integridad con productos.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchCategorias}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-bold px-4 py-3 rounded-xl border border-slate-200 shadow-sm transition text-sm"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refrescar
          </button>

          <button
            onClick={handleAbrirCrear}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl shadow-lg shadow-blue-500/30 transition text-sm"
          >
            <Plus size={18} /> Nueva Categoría
          </button>
        </div>
      </div>

      {/* Tarjetas de Estadísticas Requeridas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Categorías</span>
            <span className="text-3xl font-black text-slate-900 mt-1 block">{totalCategorias}</span>
          </div>
          <div className="p-3.5 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100">
            <Layers size={24} />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Más Productos</span>
            <span className="text-lg font-black text-slate-900 mt-1 block truncate max-w-[150px]" title={categoriaMasProductos?.nombre || "N/A"}>
              {categoriaMasProductos ? categoriaMasProductos.nombre : "N/A"}
            </span>
            <span className="text-xs text-blue-600 font-bold">
              {categoriaMasProductos ? `${categoriaMasProductos.totalProductos} productos` : "0 productos"}
            </span>
          </div>
          <div className="p-3.5 bg-purple-50 text-purple-600 rounded-2xl border border-purple-100">
            <Award size={24} />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Activas</span>
            <span className="text-3xl font-black text-emerald-600 mt-1 block">{categoriasActivas}</span>
          </div>
          <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
            <CheckCircle size={24} />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Inactivas</span>
            <span className="text-3xl font-black text-slate-500 mt-1 block">{categoriasInactivas}</span>
          </div>
          <div className="p-3.5 bg-slate-100 text-slate-500 rounded-2xl border border-slate-200">
            <XCircle size={24} />
          </div>
        </div>
      </div>

      {/* Buscador y Filtros */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative sm:col-span-2">
            <input
              type="text"
              placeholder="Buscar categoría por nombre..."
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setPaginaActual(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition"
            />
            <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
          </div>

          <div className="sm:col-span-2">
            <select
              value={orden}
              onChange={(e) => setOrden(e.target.value as any)}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition cursor-pointer"
            >
              <option value="nombre_asc">Ordenar por Nombre (A - Z)</option>
              <option value="nombre_desc">Ordenar por Nombre (Z - A)</option>
              <option value="recientes">Fecha: Más recientes primero</option>
              <option value="antiguos">Fecha: Más antiguas primero</option>
            </select>
          </div>
        </div>

        {/* Tabla de Categorías */}
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-400 text-sm font-semibold">Cargando categorías desde Supabase...</p>
          </div>
        ) : categoriasPaginadas.length === 0 ? (
          <div className="py-16 text-center text-slate-500 space-y-2">
            <AlertCircle size={36} className="mx-auto text-slate-300" />
            <p className="font-bold text-base">No se encontraron categorías.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Imagen & Nombre</th>
                  <th className="pb-3">Slug</th>
                  <th className="pb-3">Descripción</th>
                  <th className="pb-3 text-center">Productos Asociados</th>
                  <th className="pb-3">Estado</th>
                  <th className="pb-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {categoriasPaginadas.map((cat) => (
                  <tr key={cat.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-12 h-12 bg-slate-100 rounded-xl overflow-hidden shrink-0 border border-slate-200">
                          <Image src={cat.imagen} alt={cat.nombre} fill className="object-cover" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{cat.nombre}</div>
                          <div className="text-xs text-slate-400">ID: #{cat.id}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 font-mono text-xs text-slate-500">{cat.slug}</td>

                    <td className="py-4 text-xs text-slate-500 max-w-xs truncate">
                      {cat.descripcion || "Sin descripción"}
                    </td>

                    <td className="py-4 text-center">
                      <span className="inline-block bg-blue-50 text-blue-700 font-extrabold px-3 py-1 rounded-full text-xs">
                        {cat.totalProductos} productos
                      </span>
                    </td>

                    <td className="py-4">
                      <span
                        className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${
                          cat.estado === "Inactiva"
                            ? "bg-slate-100 text-slate-600 border-slate-200"
                            : "bg-emerald-100 text-emerald-800 border-emerald-200"
                        }`}
                      >
                        {cat.estado}
                      </span>
                    </td>

                    <td className="py-4 text-right space-x-1">
                      <button
                        onClick={() => handleAbrirEditar(cat)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Editar categoría"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleToggleEstado(cat)}
                        className={`p-2 rounded-lg transition ${
                          cat.estado === "Inactiva"
                            ? "text-emerald-600 hover:bg-emerald-50"
                            : "text-amber-500 hover:bg-amber-50"
                        }`}
                        title={cat.estado === "Inactiva" ? "Activar" : "Desactivar"}
                      >
                        <Power size={16} />
                      </button>
                      <button
                        onClick={() => handleIntentarEliminar(cat)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Eliminar categoría"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Paginación */}
        {totalPaginas > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
            <span>
              Página {paginaActual} de {totalPaginas}
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={paginaActual === 1}
                onClick={() => setPaginaActual((prev) => Math.max(1, prev - 1))}
                className="p-2 border rounded-xl disabled:opacity-40 hover:bg-slate-50 transition"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                disabled={paginaActual === totalPaginas}
                onClick={() => setPaginaActual((prev) => Math.min(totalPaginas, prev + 1))}
                className="p-2 border rounded-xl disabled:opacity-40 hover:bg-slate-50 transition"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL CREAR / EDITAR CATEGORÍA */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-2xl font-black text-slate-900">
                {categoriaEditar ? "Editar Categoría" : "Nueva Categoría"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4">
              {/* Nombre */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Nombre de la Categoría *</label>
                <input
                  type="text"
                  placeholder="Ej: Laptops, Accesorios, Audio"
                  value={formData.nombre}
                  onChange={(e) => {
                    setFormData({ ...formData, nombre: e.target.value });
                    if (formErrors.nombre) setFormErrors({ ...formErrors, nombre: "" });
                  }}
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition ${
                    formErrors.nombre ? "border-red-500 bg-red-50/40" : "border-slate-200"
                  }`}
                />
                {formErrors.nombre && <p className="text-xs text-red-600 font-bold mt-1">{formErrors.nombre}</p>}
              </div>

              {/* Imagen URL */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">URL de Imagen / Storage</label>
                <input
                  type="text"
                  placeholder="/images/laptop.png"
                  value={formData.imagen}
                  onChange={(e) => setFormData({ ...formData, imagen: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition"
                />
              </div>

              {/* Estado */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Estado</label>
                <select
                  value={formData.estado}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value as "Activa" | "Inactiva" })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition cursor-pointer"
                >
                  <option value="Activa">Activa</option>
                  <option value="Inactiva">Inactiva</option>
                </select>
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Descripción (Opcional)</label>
                <textarea
                  rows={3}
                  placeholder="Breve descripción de los productos en esta categoría..."
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl font-bold bg-blue-600 hover:bg-blue-700 text-white transition text-sm shadow-md"
                >
                  {isSubmitting ? "Guardando..." : categoriaEditar ? "Actualizar" : "Crear Categoría"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AVISO DE BLOQUEO DE ELIMINACIÓN POR PRODUCTOS ASOCIADOS */}
      {bloqueoEliminacion && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6 text-center">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle size={36} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">No se puede eliminar</h3>
              <p className="text-slate-600 text-sm mt-3 leading-relaxed">
                La categoría <strong className="text-slate-900">&quot;{bloqueoEliminacion.nombreCategoria}&quot;</strong> no se puede eliminar porque actualmente tiene{" "}
                <strong className="text-blue-700 font-extrabold">{bloqueoEliminacion.cantProductos} producto(s) asociado(s)</strong>.
              </p>
              <p className="text-xs text-amber-700 font-semibold bg-amber-50 p-3 rounded-2xl border border-amber-200 mt-4">
                Por favor reasigna o elimina los productos antes de intentar borrar esta categoría.
              </p>
            </div>
            <button
              onClick={() => setBloqueoEliminacion(null)}
              className="w-full py-3 rounded-xl font-bold bg-slate-900 text-white hover:bg-slate-800 transition text-sm shadow-md"
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMACIÓN ELIMINAR (SÓLO SI NO TIENE PRODUCTOS) */}
      {categoriaEliminar && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 size={32} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">¿Eliminar categoría?</h3>
              <p className="text-slate-500 text-sm mt-2">
                Esta acción eliminará permanentemente la categoría &quot;{categoriaEliminar.nombre}&quot; de Supabase.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setCategoriaEliminar(null)}
                className="flex-1 py-3 rounded-xl font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmarEliminar}
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-xl font-bold bg-red-600 hover:bg-red-700 text-white transition text-sm shadow-md"
              >
                {isSubmitting ? "Eliminando..." : "Sí, Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
