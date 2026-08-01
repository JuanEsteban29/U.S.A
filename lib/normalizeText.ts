/**
 * Normaliza una cadena de texto eliminando acentos/tildes,
 * convirtiendo a minúsculas y limpiando espacios innecesarios.
 *
 * Ejemplos:
 * "Café" -> "cafe"
 * "  Smartwatch   Pro  " -> "smartwatch pro"
 * "LAPTOP" -> "laptop"
 */
export function normalizarTexto(texto: string = ""): string {
  if (!texto) return "";
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Comprueba si un producto coincide con una consulta de búsqueda normalizada.
 * Evalúa: Nombre, Categoría, Descripción y Marca.
 */
export function coincideBusqueda(
  producto: {
    nombre?: string;
    categoria?: string;
    descripcion?: string;
    marca?: string;
  },
  queryRaw: string
): boolean {
  const queryNorm = normalizarTexto(queryRaw);
  if (!queryNorm) return true;

  const nombreNorm = normalizarTexto(producto.nombre);
  const categoriaNorm = normalizarTexto(producto.categoria);
  const descripcionNorm = normalizarTexto(producto.descripcion);
  const marcaNorm = normalizarTexto(producto.marca);

  return (
    nombreNorm.includes(queryNorm) ||
    categoriaNorm.includes(queryNorm) ||
    descripcionNorm.includes(queryNorm) ||
    marcaNorm.includes(queryNorm)
  );
}
