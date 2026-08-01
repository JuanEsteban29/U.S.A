import Navbar from "../components/Navbar";
import CatalogoGrid from "./CatalogoGrid";

type Props = {
  searchParams: Promise<{
    categoria?: string;
    categoria_id?: string;
    nombre?: string;
  }>;
};

export default async function Catalogo({ searchParams }: Props) {
  const params = await searchParams;

  return (
    <>
      <Navbar />
      <CatalogoGrid
        categoriaIdParam={params.categoria_id}
        categoriaNombreParam={params.nombre || params.categoria}
      />
    </>
  );
}