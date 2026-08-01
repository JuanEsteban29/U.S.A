import Navbar from "@/app/components/Navbar";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import DetalleProductoClient from "./DetalleProductoClient";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProductoPage({ params }: Props) {
  const { id } = await params;
  const productId = Number(id);

  if (isNaN(productId)) {
    return notFound();
  }

  // 1. Obtener producto principal de Supabase
  const { data: producto } = await supabase
    .from("productos")
    .select("*")
    .eq("id", productId)
    .single();

  if (!producto) {
    return notFound();
  }

  // 2. Obtener productos relacionados de la misma categoría o catálogo general
  let { data: relacionados } = await supabase
    .from("productos")
    .select("*")
    .neq("id", productId)
    .limit(4);

  if (producto.categoria_id) {
    const { data: relCat } = await supabase
      .from("productos")
      .select("*")
      .eq("categoria_id", producto.categoria_id)
      .neq("id", productId)
      .limit(4);

    if (relCat && relCat.length > 0) {
      relacionados = relCat;
    }
  }

  return (
    <>
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <DetalleProductoClient
          producto={producto}
          productosRelacionados={relacionados || []}
        />
      </main>
    </>
  );
}
