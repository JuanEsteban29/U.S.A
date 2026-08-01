"use client";

import { useEffect, useState, useMemo } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { AdminProduct, AdminCategory } from "@/app/types/admin";
import {
  Package,
  Search,
  Plus,
  Edit,
  Trash2,
  Copy,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  X,
  UploadCloud,
  Eye,
  FileImage,
} from "lucide-react";

const BUCKET_NAME = "productos";

const isSupabaseStorageUrl = (url: string) => {
  return url?.includes("/storage/v1/object/public/productos/") || false;
};

const extractStoragePath = (url: string) => {
  const parts = url.split("/storage/v1/object/public/productos/");
  return parts.length > 1 ? parts[1] : null;
};

const deleteStorageImageByUrl = async (url: string) => {
  if (!isSupabaseStorageUrl(url)) return;
  const filePath = extractStoragePath(url);
  if (filePath) {
    try {
      await supabase.storage.from(BUCKET_NAME).remove([filePath]);
    } catch (e) {
      console.error("Error al eliminar imagen de Supabase Storage:", e);
    }
  }
};

export default function AdminProductosPage() {
  const [productos, setProductos] = useState<AdminProduct[]>([]);
  const [categorias, setCategorias] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Buscador, Filtros, Orden y Paginación
  const [busqueda, setBusqueda] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("Todas");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [orden, setOrden] = useState<"fecha_desc" | "precio_asc" | "precio_desc">("fecha_desc");
  const [paginaActual, setPaginaActual] = useState(1);
  const itemsPorPagina = 8;

  // Modales
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productoEditar, setProductoEditar] = useState<AdminProduct | null>(null);
  const [productoEliminar, setProductoEliminar] = useState<AdminProduct | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [previewModalUrl, setPreviewModalUrl] = useState<string | null>(null);

  // Formulario
  const [formData, setFormData] = useState({
    nombre: "",
    categoria: "",
    categoria_id: null as number | null | undefined,
    precio: 0,
    precio_anterior: undefined as number | undefined,
    descuento: 0,
    stock: 10,
    rating: 5,
    envio: "Gratis",
    imagen: "/images/laptop.png",
    descripcion: "",
    estado: "Activo" as "Activo" | "Inactivo",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Cargar Productos y Categorías desde Supabase
  const fetchDatos = async () => {
    try {
      setLoading(true);
      const [prodsRes, catsRes] = await Promise.all([
        supabase.from("productos").select("*").order("created_at", { ascending: false }),
        supabase.from("categorias").select("*").order("nombre", { ascending: true }),
      ]);

      if (catsRes.data) {
        setCategorias(
          catsRes.data.map((c: Record<string, unknown>) => ({
            id: Number(c.id),
            nombre: String(c.nombre || ""),
            slug: String(c.slug || String(c.nombre || "").toLowerCase()),
            totalProductos: 0,
            imagen: String(c.imagen || "/images/laptop.png"),
            estado: c.estado === "Inactiva" ? "Inactiva" : "Activa",
          }))
        );
      }

      if (prodsRes.data) {
        setProductos(
          prodsRes.data.map((p: Record<string, unknown>) => ({
            id: Number(p.id),
            nombre: String(p.nombre || ""),
            categoria: String(p.categoria || "General"),
            categoria_id: p.categoria_id ? Number(p.categoria_id) : null,
            precio: Number(p.precio || 0),
            precio_anterior: p.precio_anterior ? Number(p.precio_anterior) : null,
            descuento: Number(p.descuento || 0),
            stock: Number(p.stock || 0),
            rating: Number(p.rating || 5),
            envio: String(p.envio || "Gratis"),
            imagen: String(p.imagen || "/images/laptop.png"),
            descripcion: String(p.descripcion || ""),
            estado: p.estado === "Inactivo" ? "Inactivo" : "Activo",
            created_at: String(p.created_at || ""),
          }))
        );
      }
    } catch (err) {
      console.error("Error al cargar datos en admin productos:", err);
      showToast("Error cargando productos desde Supabase");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatos();
  }, []);

  // Subir Archivo a Supabase Storage Bucket "productos"
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation 1: Extension / MIME Type
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type.toLowerCase())) {
      showToast("Formato no permitido. Solo se aceptan imágenes JPG, JPEG, PNG o WEBP.");
      return;
    }

    // Validation 2: Max 5 MB
    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      showToast("El archivo supera el tamaño máximo permitido de 5 MB.");
      return;
    }

    try {
      setUploadingImage(true);
      const ext = file.name.split(".").pop() || "png";
      const filename = `prod_${Date.now()}_${Math.random().toString(36).substring(7)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filename, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        // Si el bucket no existe en Supabase, avisamos al usuario
        if (uploadError.message?.includes("not found") || uploadError.message?.includes("Bucket")) {
          throw new Error("El bucket 'productos' no existe en Supabase Storage. Revisa las instrucciones de configuración.");
        }
        throw uploadError;
      }

      const { data: urlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(filename);

      const publicUrl = urlData.publicUrl;

      // Si estábamos reemplazando una imagen previa de storage, la borramos
      if (formData.imagen && isSupabaseStorageUrl(formData.imagen)) {
        await deleteStorageImageByUrl(formData.imagen);
      }

      setFormData((prev) => ({ ...prev, imagen: publicUrl }));
      showToast("¡Imagen subida exitosamente a Supabase Storage!");
    } catch (err: any) {
      console.error("Error al subir archivo a Storage:", err);
      showToast(err.message || "Error al subir la imagen a Supabase Storage");
    } finally {
      setUploadingImage(false);
    }
  };

  // Alternar Estado Activo/Inactivo rápido
  const handleToggleEstado = async (prod: AdminProduct) => {
    const nuevoEstado = prod.estado === "Inactivo" ? "Activo" : "Inactivo";
    try {
      const { error } = await supabase
        .from("productos")
        .update({ estado: nuevoEstado })
        .eq("id", prod.id);

      if (error) throw error;

      setProductos((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, estado: nuevoEstado } : p))
      );
      showToast(`Producto ${nuevoEstado === "Activo" ? "activado" : "desactivado"}`);
    } catch (e) {
      console.error("Error al cambiar estado:", e);
      showToast("Error al cambiar estado del producto");
    }
  };

  // Duplicar Producto
  const handleDuplicar = async (prod: AdminProduct) => {
    try {
      const nombreCopia = `${prod.nombre} (Copia)`;
      const catObj = categorias.find((c) => c.nombre.toLowerCase() === prod.categoria.toLowerCase());

      const { error } = await supabase
        .from("productos")
        .insert({
          nombre: nombreCopia,
          categoria: prod.categoria,
          categoria_id: catObj?.id || prod.categoria_id || null,
          precio: prod.precio,
          precio_anterior: prod.precio_anterior || null,
          descuento: prod.descuento || 0,
          stock: prod.stock,
          rating: prod.rating || 5,
          envio: prod.envio || "Gratis",
          imagen: prod.imagen,
          descripcion: prod.descripcion || "",
          estado: prod.estado,
        });

      if (error) throw error;

      await fetchDatos();
      showToast(`¡"${nombreCopia}" duplicado exitosamente!`);
    } catch (e) {
      console.error("Error al duplicar producto:", e);
      showToast("Error al duplicar el producto");
    }
  };

  // Abrir Modal Crear
  const handleAbrirCrear = () => {
    setProductoEditar(null);
    setFormData({
      nombre: "",
      categoria: categorias[0]?.nombre || "General",
      categoria_id: null,
      precio: 0,
      precio_anterior: undefined,
      descuento: 0,
      stock: 10,
      rating: 5,
      envio: "Gratis",
      imagen: "/images/laptop.png",
      descripcion: "",
      estado: "Activo",
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Abrir Modal Editar
  const handleAbrirEditar = (prod: AdminProduct) => {
    setProductoEditar(prod);
    setFormData({
      nombre: prod.nombre,
      categoria: prod.categoria,
      categoria_id: prod.categoria_id,
      precio: prod.precio,
      precio_anterior: prod.precio_anterior || undefined,
      descuento: prod.descuento || 0,
      stock: prod.stock,
      rating: prod.rating || 5,
      envio: prod.envio || "Gratis",
      imagen: prod.imagen,
      descripcion: prod.descripcion || "",
      estado: prod.estado === "Inactivo" ? "Inactivo" : "Activo",
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  // Validar Formulario
  const validarForm = (): boolean => {
    const errs: Record<string, string> = {};
    if (!formData.nombre.trim()) errs.nombre = "El nombre del producto es obligatorio";
    if (formData.precio <= 0) errs.precio = "El precio debe ser mayor a 0";
    if (formData.stock < 0) errs.stock = "El stock no puede ser negativo";
    if (!formData.imagen.trim()) errs.imagen = "La imagen es obligatoria";
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // Guardar (Crear o Editar)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validarForm()) return;

    try {
      setIsSubmitting(true);
      const catObj = categorias.find((c) => c.nombre.toLowerCase() === formData.categoria.toLowerCase());

      const payload: Record<string, any> = {
        nombre: formData.nombre,
        categoria: formData.categoria,
        categoria_id: catObj?.id || null,
        precio: Number(formData.precio),
        precio_anterior: formData.precio_anterior ? Number(formData.precio_anterior) : null,
        descuento: formData.descuento ? Number(formData.descuento) : 0,
        stock: Number(formData.stock),
        rating: Number(formData.rating || 5),
        envio: formData.envio || "Gratis",
        imagen: formData.imagen,
        descripcion: formData.descripcion || "",
        estado: formData.estado,
      };

      if (productoEditar) {
        const { error } = await supabase
          .from("productos")
          .update(payload)
          .eq("id", productoEditar.id);

        if (error) throw error;
        showToast("¡Producto actualizado correctamente!");
      } else {
        const { error } = await supabase
          .from("productos")
          .insert(payload);

        if (error) throw error;
        showToast("¡Nuevo producto registrado correctamente!");
      }

      setIsModalOpen(false);
      await fetchDatos();
    } catch (err: any) {
      console.error("Error guardando producto:", err);
      showToast(err.message || "Error al guardar el producto");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Eliminar Producto & su Imagen de Storage si aplica
  const handleConfirmarEliminar = async () => {
    if (!productoEliminar) return;
    try {
      setIsSubmitting(true);

      // Si la imagen pertenece al storage de Supabase, la eliminamos
      if (productoEliminar.imagen && isSupabaseStorageUrl(productoEliminar.imagen)) {
        await deleteStorageImageByUrl(productoEliminar.imagen);
      }

      const { error } = await supabase
        .from("productos")
        .delete()
        .eq("id", productoEliminar.id);

      if (error) throw error;

      setProductoEliminar(null);
      await fetchDatos();
      showToast("Producto e imagen eliminados de la base de datos");
    } catch (err) {
      console.error("Error eliminando producto:", err);
      showToast("No se pudo eliminar el producto");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtrado y Ordenamiento
  const productosFiltrados = useMemo(() => {
    let res = [...productos];

    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      res = res.filter((p) => p.nombre.toLowerCase().includes(q));
    }

    if (filtroCategoria !== "Todas") {
      res = res.filter((p) => p.categoria.toLowerCase() === filtroCategoria.toLowerCase());
    }

    if (filtroEstado !== "Todos") {
      res = res.filter((p) => p.estado === filtroEstado);
    }

    if (orden === "fecha_desc") {
      res.sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime());
    } else if (orden === "precio_asc") {
      res.sort((a, b) => a.precio - b.precio);
    } else if (orden === "precio_desc") {
      res.sort((a, b) => b.precio - a.precio);
    }

    return res;
  }, [productos, busqueda, filtroCategoria, filtroEstado, orden]);

  // Paginación
  const totalPaginas = Math.ceil(productosFiltrados.length / itemsPorPagina) || 1;
  const productosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * itemsPorPagina;
    return productosFiltrados.slice(inicio, inicio + itemsPorPagina);
  }, [productosFiltrados, paginaActual]);

  return (
    <div className="space-y-8">
      {/* Toast Notificación */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white font-bold text-sm px-6 py-3.5 rounded-2xl shadow-2xl z-50 flex items-center gap-3 animate-fade-in border border-slate-700">
          <CheckCircle2 size={18} className="text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Package className="text-blue-600" size={32} />
            Gestión de Productos ({productosFiltrados.length})
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Administración con integración directa a Supabase Storage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDatos}
            className="flex items-center gap-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-4 py-2.5 rounded-xl transition text-sm bg-white shadow-sm"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refrescar
          </button>
          <button
            onClick={handleAbrirCrear}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-blue-500/30 transition text-sm"
          >
            <Plus size={18} /> Nuevo Producto
          </button>
        </div>
      </div>

      {/* Buscador y Filtros */}
      <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-100 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar por nombre..."
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setPaginaActual(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition"
            />
            <Search className="absolute left-3.5 top-3 text-slate-400" size={18} />
          </div>

          <div>
            <select
              value={filtroCategoria}
              onChange={(e) => {
                setFiltroCategoria(e.target.value);
                setPaginaActual(1);
              }}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition cursor-pointer"
            >
              <option value="Todas">Todas las categorías</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.nombre}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={filtroEstado}
              onChange={(e) => {
                setFiltroEstado(e.target.value);
                setPaginaActual(1);
              }}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition cursor-pointer"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Activo">Activo</option>
              <option value="Inactivo">Inactivo</option>
            </select>
          </div>

          <div>
            <select
              value={orden}
              onChange={(e) => setOrden(e.target.value as any)}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600 transition cursor-pointer"
            >
              <option value="fecha_desc">Fecha: Más recientes</option>
              <option value="precio_asc">Precio: Menor a Mayor</option>
              <option value="precio_desc">Precio: Mayor a Menor</option>
            </select>
          </div>
        </div>

        {/* Tabla de Productos */}
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-400 text-sm font-semibold">Cargando catálogo...</p>
          </div>
        ) : productosPaginados.length === 0 ? (
          <div className="py-16 text-center text-slate-500 space-y-2">
            <AlertCircle size={36} className="mx-auto text-slate-300" />
            <p className="font-bold text-base">No se encontraron productos.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Imagen (Miniatura)</th>
                  <th className="pb-3">Nombre</th>
                  <th className="pb-3">Categoría</th>
                  <th className="pb-3">Precio</th>
                  <th className="pb-3">Stock</th>
                  <th className="pb-3">Estado</th>
                  <th className="pb-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {productosPaginados.map((prod) => (
                  <tr key={prod.id} className="hover:bg-slate-50/70 transition">
                    {/* Miniatura de Imagen con clic para Vista Previa */}
                    <td className="py-3">
                      <div
                        onClick={() => setPreviewModalUrl(prod.imagen)}
                        className="w-12 h-12 bg-slate-100 rounded-xl overflow-hidden relative cursor-pointer group border border-slate-200"
                        title="Haz clic para ver imagen ampliada"
                      >
                        <Image
                          src={prod.imagen}
                          alt={prod.nombre}
                          fill
                          sizes="48px"
                          unoptimized
                          className="object-cover group-hover:scale-110 transition duration-200"
                        />
                        <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition">
                          <Eye size={14} />
                        </div>
                      </div>
                    </td>

                    {/* Nombre */}
                    <td className="py-3">
                      <div className="font-bold text-slate-900">{prod.nombre}</div>
                    </td>

                    {/* Categoría */}
                    <td className="py-3 text-slate-600 font-semibold">{prod.categoria}</td>

                    {/* Precio */}
                    <td className="py-3 font-extrabold text-blue-700">
                      ${prod.precio.toLocaleString("es-CL")}
                    </td>

                    {/* Stock */}
                    <td className="py-3">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          prod.stock <= 0
                            ? "bg-red-100 text-red-700"
                            : prod.stock <= 5
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {prod.stock} un.
                      </span>
                    </td>

                    {/* Estado */}
                    <td className="py-3">
                      <button
                        onClick={() => handleToggleEstado(prod)}
                        className={`text-xs font-bold px-3 py-1 rounded-full border transition ${
                          prod.estado === "Inactivo"
                            ? "bg-slate-100 text-slate-600 border-slate-200"
                            : "bg-emerald-100 text-emerald-800 border-emerald-200"
                        }`}
                      >
                        {prod.estado}
                      </button>
                    </td>

                    {/* Acciones */}
                    <td className="py-3 text-right space-x-1">
                      <button
                        onClick={() => handleAbrirEditar(prod)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Editar"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDuplicar(prod)}
                        className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition"
                        title="Duplicar"
                      >
                        <Copy size={16} />
                      </button>
                      <button
                        onClick={() => setProductoEliminar(prod)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Eliminar"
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

      {/* MODAL CREAR / EDITAR PRODUCTO CON SUPABASE STORAGE */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-2xl font-black text-slate-900">
                {productoEditar ? "Editar Producto" : "Nuevo Producto"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Nombre */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Nombre del Producto *</label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="Ej: Smartwatch Sport Pro"
                  />
                  {formErrors.nombre && <p className="text-xs text-red-600 mt-1">{formErrors.nombre}</p>}
                </div>

                {/* Categoría */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Categoría *</label>
                  <select
                    value={formData.categoria}
                    onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {categorias.map((c) => (
                      <option key={c.id} value={c.nombre}>
                        {c.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Precio */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Precio ($ USD) *</label>
                  <input
                    type="number"
                    value={formData.precio}
                    onChange={(e) => setFormData({ ...formData, precio: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  {formErrors.precio && <p className="text-xs text-red-600 mt-1">{formErrors.precio}</p>}
                </div>

                {/* Stock */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Stock Inicial *</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  {formErrors.stock && <p className="text-xs text-red-600 mt-1">{formErrors.stock}</p>}
                </div>

                {/* SUBIDA DE IMAGEN A SUPABASE STORAGE */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase">
                    Imagen del Producto (Supabase Storage) *
                  </label>

                  <div className="flex flex-col sm:flex-row items-center gap-4 p-4 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    {/* Previsualizador */}
                    <div className="w-20 h-20 bg-slate-200 rounded-xl overflow-hidden relative border shrink-0">
                      {formData.imagen ? (
                        <Image src={formData.imagen} alt="Preview" fill unoptimized className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <FileImage size={24} />
                        </div>
                      )}
                    </div>

                    {/* Selector de Archivos de Dispositivo */}
                    <div className="flex-1 space-y-2 text-center sm:text-left">
                      <label className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs cursor-pointer transition shadow-sm">
                        <UploadCloud size={16} />
                        {uploadingImage ? "Subiendo a Storage..." : "Seleccionar Archivo de Dispositivo"}
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          disabled={uploadingImage}
                          onChange={handleFileSelect}
                          className="hidden"
                        />
                      </label>
                      <p className="text-[11px] text-slate-400">
                        Formatos: JPG, JPEG, PNG, WEBP. Máximo: 5 MB.
                      </p>

                      {/* Opción híbrida: editar URL manual */}
                      <input
                        type="text"
                        value={formData.imagen}
                        onChange={(e) => setFormData({ ...formData, imagen: e.target.value })}
                        placeholder="O pega una URL pública..."
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-mono bg-white outline-none focus:ring-1 focus:ring-blue-600"
                      />
                    </div>
                  </div>
                  {formErrors.imagen && <p className="text-xs text-red-600">{formErrors.imagen}</p>}
                </div>

                {/* Estado */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Estado</label>
                  <select
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value as "Activo" | "Inactivo" })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>

                {/* Envío */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Costo de Envío</label>
                  <input
                    type="text"
                    value={formData.envio}
                    onChange={(e) => setFormData({ ...formData, envio: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="Ej: Gratis"
                  />
                </div>

                {/* Descripción */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">Descripción (Opcional)</label>
                  <textarea
                    rows={3}
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-600"
                    placeholder="Breve descripción del producto..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl font-bold text-sm text-slate-600 hover:bg-slate-100 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || uploadingImage}
                  className="px-6 py-2.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/30 transition disabled:opacity-50"
                >
                  {isSubmitting ? "Guardando..." : productoEditar ? "Guardar Cambios" : "Crear Producto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL VISTA PREVIA AMPLIADA DE IMAGEN */}
      {previewModalUrl && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="relative bg-white p-2 rounded-3xl max-w-2xl w-full shadow-2xl space-y-4 text-center">
            <button
              onClick={() => setPreviewModalUrl(null)}
              className="absolute top-4 right-4 bg-slate-900/70 hover:bg-slate-900 text-white p-2 rounded-full z-10 transition"
            >
              <X size={20} />
            </button>
            <div className="relative w-full h-[60vh] rounded-2xl overflow-hidden bg-slate-100">
              <Image src={previewModalUrl} alt="Vista previa ampliada" fill unoptimized className="object-contain" />
            </div>
            <p className="text-xs text-slate-400 font-mono break-all px-4 pb-2">{previewModalUrl}</p>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMAR ELIMINACIÓN */}
      {productoEliminar && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-6 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <Trash2 size={32} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900">¿Eliminar producto?</h3>
              <p className="text-slate-500 text-sm mt-2">
                ¿Estás seguro de que deseas eliminar <strong className="text-slate-900">&quot;{productoEliminar.nombre}&quot;</strong>? Su imagen en Supabase Storage también será removida.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setProductoEliminar(null)}
                className="flex-1 py-3 rounded-xl font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmarEliminar}
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-xl font-bold bg-red-600 hover:bg-red-700 text-white transition text-sm shadow-md disabled:opacity-50"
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
