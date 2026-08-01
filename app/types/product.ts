export type Product = {
  id: number;
  nombre: string;
  categoria_id?: number | null;
  categoria?: string;
  precio: number;
  precio_anterior?: number | null;
  precioAnterior?: number | null;
  descuento?: number;
  stock?: number;
  rating?: number;
  reviews?: number;
  envio?: string;
  imagen: string;
  descripcion?: string;
  created_at?: string;
};
