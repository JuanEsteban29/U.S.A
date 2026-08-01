"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import ProductCard, { ProductCardSkeleton } from "../components/ProductCard";
import { useSearch } from "../context/SearchContext";
import { supabase } from "@/lib/supabase";
import { Product } from "@/app/types/product";
import { Category } from "@/app/types/category";
import {
  Search,
  X,
  SearchX,
  Filter,
  AlertCircle,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Laptop,
  House,
  CookingPot,
  Shirt,
  Hammer,
  Gamepad2,
  Baby,
  HeartPulse,
  Tags,
} from "lucide-react";

import { coincideBusqueda } from "@/lib/normalizeText";

type CatalogoGridProps = {
  categoriaIdParam?: string;
  categoriaNombreParam?: string;
};

// Mapeo dinámico de íconos para las tarjetas de categoría
const categoryIconMap: Record<string, any> = {
  tecnologia: Laptop,
  hogar: House,
  cocina: CookingPot,
  moda: Shirt,
  herramientas: Hammer,
  juguetes: Gamepad2,
  bebes: Baby,
  salud: HeartPulse,
};

export default function CatalogoGrid({
  categoriaIdParam,
  categoriaNombreParam,
}: CatalogoGridProps) {
  const { busqueda, limpiarBusqueda } = useSearch();

  const [categorias, setCategorias] = useState<Category[]>([]);
  const [todosLosProductos, setTodosLosProductos] = useState<Product[]>([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<number | null>(
    categoriaIdParam ? Number(categoriaIdParam) : null
  );

  const [orden, setOrden] = useState<string>("recientes");
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const itemsPorPagina = 12;

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Debounce de 300 ms en el texto de búsqueda
  const [debouncedBusqueda, setDebouncedBusqueda] = useState(busqueda);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedBusqueda(busqueda);
    }, 300);

    return () => clearTimeout(timer);
  }, [busqueda]);

  // Carga inicial de categorías y productos
  useEffect(() => {
    async function cargarDatosIniciales() {
      try {
        setLoading(true);
        setErrorMsg(null);

        const [resCategorias, resProductos] = await Promise.all([
          supabase.from("categorias").select("*").order("id", { ascending: true }),
          supabase.from("productos").select("*").order("id", { ascending: true }),
        ]);

        if (resCategorias.error) throw resCategorias.error;
        if (resProductos.error) throw resProductos.error;

        setCategorias(resCategorias.data || []);
        setTodosLosProductos(resProductos.data || []);
      } catch (err: any) {
        console.error("Error cargando datos de Supabase:", err);
        setErrorMsg("No se pudieron cargar los datos desde la base de datos.");
      } finally {
        setLoading(false);
      }
    }

    cargarDatosIniciales();
  }, []);

  // Actualizar si llega parámetro de categoría por URL
  useEffect(() => {
    if (categoriaIdParam) {
      setCategoriaSeleccionada(Number(categoriaIdParam));
    }
  }, [categoriaIdParam]);

  // Restablecer a página 1 al cambiar filtros
  useEffect(() => {
    setPaginaActual(1);
  }, [categoriaSeleccionada, debouncedBusqueda, orden]);

  // Filtrado y Ordenamiento Optimizado
  const productosFiltrados = useMemo(() => {
    let resultado = todosLosProductos.filter((producto) => {
      // 1. Coincidencia por Categoría
      const coincideCat =
        categoriaSeleccionada === null
          ? true
          : producto.categoria_id === categoriaSeleccionada;

      // 2. Coincidencia por Texto de Búsqueda
      const coincideSearch = coincideBusqueda(producto, debouncedBusqueda);

      return coincideCat && coincideSearch;
    });

    // Ordenamiento
    switch (orden) {
      case "precio_asc":
        resultado.sort((a, b) => Number(a.precio) - Number(b.precio));
        break;
      case "precio_desc":
        resultado.sort((a, b) => Number(b.precio) - Number(a.precio));
        break;
      case "nombre_asc":
        resultado.sort((a, b) => a.nombre.localeCompare(b.nombre));
        break;
      case "recientes":
      default:
        resultado.sort((a, b) => Number(b.id) - Number(a.id));
        break;
    }

    return resultado;
  }, [todosLosProductos, categoriaSeleccionada, debouncedBusqueda, orden]);

  // Cálculo de Paginación
  const totalPaginas = Math.ceil(productosFiltrados.length / itemsPorPagina);
  const productosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * itemsPorPagina;
    return productosFiltrados.slice(inicio, inicio + itemsPorPagina);
  }, [productosFiltrados, paginaActual]);

  const cambiarPagina = (nuevaPagina: number) => {
    if (nuevaPagina >= 1 && nuevaPagina <= totalPaginas) {
      setPaginaActual(nuevaPagina);
      window.scrollTo({ top: 300, behavior: "smooth" });
    }
  };

  // Calcular conteo de productos por categoría
  const conteoPorCategoria = useMemo(() => {
    const mapa: Record<number, number> = {};
    todosLosProductos.forEach((p) => {
      if (p.categoria_id) {
        mapa[p.categoria_id] = (mapa[p.categoria_id] || 0) + 1;
      }
    });
    return mapa;
  }, [todosLosProductos]);

  return (
    <main className="bg-slate-50 min-h-screen">
      
      {/* 1. ENCABEZADO PREMIUM CON BREADCRUMB */}
      <section className="bg-gradient-to-r from-blue-950 via-slate-900 to-blue-900 text-white py-16 px-6 relative overflow-hidden border-b border-slate-800">
        <div className="max-w-7xl mx-auto space-y-4 text-center lg:text-left relative z-10">
          
          {/* Breadcrumb */}
          <div className="flex items-center justify-center lg:justify-start gap-2 text-xs font-bold text-blue-300 uppercase tracking-widest">
            <Link href="/" className="hover:text-yellow-400 transition">
              Inicio
            </Link>
            <span>/</span>
            <span className="text-white">Catálogo</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
            Explora nuestro catálogo
          </h1>

          <p className="text-slate-300 text-base sm:text-lg max-w-2xl">
            Productos importados directamente desde Estados Unidos para hogares y negocios.
          </p>
        </div>
      </section>

      {/* CONTENIDO PRINCIPAL */}
      <section className="max-w-7xl mx-auto px-6 py-16 space-y-12">
        
        {/* 2. BARRA SUPERIOR MODERNA (Toolbar de Controles & Contador) */}
        {!loading && !errorMsg && (
          <div className="bg-white rounded-3xl p-6 shadow-md border border-slate-200/80 flex flex-col lg:flex-row items-center justify-between gap-6">
            
            {/* Buscador de productos */}
            <div className="relative w-full lg:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Buscar productos..."
                value={busqueda}
                onChange={(e) => setDebouncedBusqueda(e.target.value)}
                className="w-full pl-11 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 text-sm font-medium focus:outline-none focus:border-blue-600 focus:bg-white transition"
              />
              {busqueda && (
                <button
                  onClick={limpiarBusqueda}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-full"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Controles de Selección & Ordenamiento */}
            <div className="flex flex-wrap items-center justify-between w-full lg:w-auto gap-4">
              
              {/* Selector de Categoría Dropdown */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter size={16} className="text-blue-600 shrink-0" />
                <select
                  value={categoriaSeleccionada ?? ""}
                  onChange={(e) =>
                    setCategoriaSeleccionada(
                      e.target.value === "" ? null : Number(e.target.value)
                    )
                  }
                  className="w-full sm:w-auto bg-slate-50 border border-slate-200 text-slate-800 text-sm font-bold rounded-2xl px-4 py-3 outline-none focus:border-blue-600 cursor-pointer min-h-[44px]"
                >
                  <option value="">Todas las categorías</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {/* Selector de Ordenamiento */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <ArrowUpDown size={16} className="text-blue-600 shrink-0" />
                <select
                  value={orden}
                  onChange={(e) => setOrden(e.target.value)}
                  className="w-full sm:w-auto bg-slate-50 border border-slate-200 text-slate-800 text-sm font-bold rounded-2xl px-4 py-3 outline-none focus:border-blue-600 cursor-pointer min-h-[44px]"
                >
                  <option value="recientes">Más recientes</option>
                  <option value="precio_asc">Precio menor</option>
                  <option value="precio_desc">Precio mayor</option>
                  <option value="nombre_asc">Nombre A-Z</option>
                </select>
              </div>

              {/* Contador de Productos */}
              <div className="w-full sm:w-auto text-center sm:text-left text-xs sm:text-sm font-extrabold text-blue-900 bg-blue-50 px-4 py-3 rounded-2xl border border-blue-100 shrink-0 min-h-[44px] flex items-center justify-center">
                Mostrando {productosPaginados.length} de {productosFiltrados.length} productos
              </div>

            </div>
          </div>
        )}

        {/* 3. TARJETAS DE CATEGORÍAS CON ÍCONO & CONTADOR */}
        {!loading && !errorMsg && categorias.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">
              Filtrar por Categoría
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {/* Card "Todos" */}
              <button
                onClick={() => setCategoriaSeleccionada(null)}
                className={`p-4 rounded-2xl border transition-all duration-200 text-left flex flex-col justify-between h-28 group ${
                  categoriaSeleccionada === null
                    ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/30"
                    : "bg-white text-slate-800 border-slate-200 hover:border-blue-600 hover:shadow-md"
                }`}
              >
                <LayoutGrid size={24} className={categoriaSeleccionada === null ? "text-white" : "text-blue-600"} />
                <div>
                  <p className="font-extrabold text-sm line-clamp-1">Todos los productos</p>
                  <p className={`text-xs ${categoriaSeleccionada === null ? "text-blue-100" : "text-slate-500"}`}>
                    {todosLosProductos.length} productos
                  </p>
                </div>
              </button>

              {/* Tarjetas por Categoría */}
              {categorias.map((cat) => {
                const isSelected = categoriaSeleccionada === cat.id;
                const slugKey = (cat.slug || cat.nombre).toLowerCase();
                const Icon = categoryIconMap[slugKey] || Tags;
                const totalProds = conteoPorCategoria[cat.id] || 0;

                return (
                  <button
                    key={cat.id}
                    onClick={() => setCategoriaSeleccionada(cat.id)}
                    className={`p-4 rounded-2xl border transition-all duration-200 text-left flex flex-col justify-between h-28 group ${
                      isSelected
                        ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/30"
                        : "bg-white text-slate-800 border-slate-200 hover:border-blue-600 hover:shadow-md"
                    }`}
                  >
                    <Icon size={24} className={isSelected ? "text-white" : "text-blue-600"} />
                    <div>
                      <p className="font-extrabold text-sm line-clamp-1">{cat.nombre}</p>
                      <p className={`text-xs ${isSelected ? "text-blue-100" : "text-slate-500"}`}>
                        {totalProds} productos
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 6. ESTADO DE CARGA (SKELETON LOADING) */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        )}

        {/* ERROR DE CONEXIÓN */}
        {!loading && errorMsg && (
          <div className="bg-white rounded-3xl p-12 text-center shadow-lg border border-red-100 max-w-xl mx-auto my-8 space-y-4">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle size={36} />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">Error de Conexión</h3>
            <p className="text-slate-600 text-sm">{errorMsg}</p>
          </div>
        )}

        {/* 7. SIN RESULTADOS (Ilustración & Limpiar Filtros) */}
        {!loading && !errorMsg && productosFiltrados.length === 0 && (
          <div className="bg-white rounded-3xl p-12 sm:p-16 text-center shadow-lg border border-slate-200 max-w-xl mx-auto my-12 space-y-6">
            <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <SearchX size={48} />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-900">
                No encontramos productos con ese criterio.
              </h3>
              <p className="text-slate-500 text-sm leading-relaxed max-w-md mx-auto">
                Intenta ajustar los términos de búsqueda o cambiar la categoría seleccionada para volver a explorar.
              </p>
            </div>
            <div className="pt-2">
              <button
                onClick={() => {
                  setCategoriaSeleccionada(null);
                  limpiarBusqueda();
                  setOrden("recientes");
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-8 py-4 rounded-2xl transition shadow-lg shadow-blue-600/20 text-sm"
              >
                Limpiar filtros
              </button>
            </div>
          </div>
        )}

        {/* 4 & 9. CARDS PREMIUM & GRILLA RESPONSIVA (4 cols desktop, 2 cols tablet, 1 col mobile) */}
        {!loading && !errorMsg && productosPaginados.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {productosPaginados.map((producto) => (
              <ProductCard
                key={producto.id}
                id={producto.id}
                nombre={producto.nombre}
                precio={producto.precio}
                rating={producto.rating}
                reviews={producto.reviews}
                envio={producto.envio}
                stock={producto.stock}
                imagen={producto.imagen}
              />
            ))}
          </div>
        )}

        {/* 8. PAGINACIÓN MODERNA (< 1 2 3 4 >) */}
        {!loading && !errorMsg && totalPaginas > 1 && (
          <div className="flex items-center justify-center gap-2 pt-12 pb-6">
            {/* Botón Anterior */}
            <button
              disabled={paginaActual === 1}
              onClick={() => cambiarPagina(paginaActual - 1)}
              className="w-11 h-11 rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-slate-700 disabled:hover:border-slate-200 transition-all flex items-center justify-center shadow-sm"
            >
              <ChevronLeft size={18} />
            </button>

            {/* Números de Página */}
            {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                onClick={() => cambiarPagina(num)}
                className={`w-11 h-11 rounded-2xl font-extrabold text-sm transition-all shadow-sm ${
                  paginaActual === num
                    ? "bg-blue-600 text-white shadow-blue-600/30 scale-105"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                {num}
              </button>
            ))}

            {/* Botón Siguiente */}
            <button
              disabled={paginaActual === totalPaginas}
              onClick={() => cambiarPagina(paginaActual + 1)}
              className="w-11 h-11 rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-slate-700 disabled:hover:border-slate-200 transition-all flex items-center justify-center shadow-sm"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}

      </section>
    </main>
  );
}
