-- ====================================================================
-- SCRIPT SQL DE BASE DE DATOS PARA LUXORA GLOBAL IMPORT (SUPABASE)
-- Copia y pega este script en el SQL Editor de Supabase y presiona "RUN"
-- ====================================================================

-- 1. Habilitar extensión para UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Limpieza preventiva en orden inverso de dependencias
DROP TABLE IF EXISTS carrito CASCADE;
DROP TABLE IF EXISTS favoritos CASCADE;
DROP TABLE IF EXISTS detalle_pedidos CASCADE;
DROP TABLE IF EXISTS pedidos CASCADE;
DROP TABLE IF EXISTS clientes CASCADE;
DROP TABLE IF EXISTS productos CASCADE;
DROP TABLE IF EXISTS categorias CASCADE;

-- ====================================================================
-- CREACIÓN DE TABLAS Y RELACIONES (LLAVES FORÁNEAS)
-- ====================================================================

-- TABLA 1: Categorías
CREATE TABLE categorias (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    imagen TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLA 2: Productos
CREATE TABLE productos (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre TEXT NOT NULL,
    categoria_id BIGINT REFERENCES categorias(id) ON DELETE SET NULL,
    precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
    precio_anterior NUMERIC(10, 2) CHECK (precio_anterior >= 0),
    descuento INT DEFAULT 0 CHECK (descuento BETWEEN 0 AND 100),
    stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    rating NUMERIC(3, 2) DEFAULT 5.0 CHECK (rating BETWEEN 0 AND 5),
    reviews INT DEFAULT 0 CHECK (reviews >= 0),
    envio TEXT DEFAULT 'Gratis',
    imagen TEXT NOT NULL,
    descripcion TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLA 3: Clientes
CREATE TABLE clientes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre_completo TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    telefono TEXT,
    direccion TEXT,
    ciudad TEXT,
    estado_provincia TEXT,
    codigo_postal TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLA 4: Pedidos (Órdenes de Compra)
CREATE TABLE pedidos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero_orden TEXT NOT NULL UNIQUE, -- Formato: LUX-YYYYMMDD-XXXX
    cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
    nombre_cliente TEXT,
    email TEXT,
    telefono TEXT,
    direccion TEXT,
    ciudad TEXT,
    pais TEXT DEFAULT 'Chile',
    referencia TEXT,
    subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
    impuestos NUMERIC(10, 2) DEFAULT 0 CHECK (impuestos >= 0),
    envio NUMERIC(10, 2) DEFAULT 0 CHECK (envio >= 0),
    total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
    estado TEXT DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente', 'Procesando', 'Completado', 'Cancelado')),
    metodo_pago TEXT NOT NULL, -- tarjeta, paypal, whatsapp, transferencia
    notas_pedido TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- TABLA 5: Detalle de Pedidos (Líneas de Productos por Órden)
CREATE TABLE detalle_pedidos (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id BIGINT REFERENCES productos(id) ON DELETE SET NULL,
    nombre_producto TEXT NOT NULL,
    precio_unitario NUMERIC(10, 2) NOT NULL CHECK (precio_unitario >= 0),
    cantidad INT NOT NULL CHECK (cantidad > 0),
    subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0)
);

-- TABLA 6: Favoritos (Lista de Deseos de Clientes)
CREATE TABLE favoritos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
    producto_id INT NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_favorito_cliente_producto UNIQUE (cliente_id, producto_id)
);

-- TABLA 7: Carrito de Compras
CREATE TABLE carrito (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
    producto_id INT NOT NULL REFERENCES productos(id) ON DELETE CASCADE,
    cantidad INT NOT NULL DEFAULT 1 CHECK (cantidad > 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT uq_carrito_cliente_producto UNIQUE (cliente_id, producto_id)
);

-- ====================================================================
-- CREACIÓN DE ÍNDICES PARA ALTO RENDIMIENTO
-- ====================================================================
CREATE INDEX idx_productos_categoria ON productos(categoria_id);
CREATE INDEX idx_pedidos_cliente ON pedidos(cliente_id);
CREATE INDEX idx_pedidos_numero_orden ON pedidos(numero_orden);
CREATE INDEX idx_detalle_pedidos_pedido ON detalle_pedidos(pedido_id);
CREATE INDEX idx_favoritos_cliente ON favoritos(cliente_id);
CREATE INDEX idx_carrito_cliente ON carrito(cliente_id);

-- ====================================================================
-- HABILITACIÓN DE SEGURIDAD NIVEL DE FILA (ROW LEVEL SECURITY - RLS)
-- ====================================================================
ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE detalle_pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE favoritos ENABLE ROW LEVEL SECURITY;
ALTER TABLE carrito ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Permitir lectura publica de categorias" ON categorias FOR SELECT USING (true);
CREATE POLICY "Permitir lectura publica de productos" ON productos FOR SELECT USING (true);
CREATE POLICY "Permitir lectura publica de clientes" ON clientes FOR SELECT USING (true);

CREATE POLICY "Permitir insercion publica de pedidos" ON pedidos FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir lectura publica de pedidos" ON pedidos FOR SELECT USING (true);

CREATE POLICY "Permitir insercion publica de detalle_pedidos" ON detalle_pedidos FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir lectura publica de detalle_pedidos" ON detalle_pedidos FOR SELECT USING (true);

-- POLÍTICAS RLS PARA FAVORITOS (Asociados a auth.uid())
CREATE POLICY "Usuarios ven sus propios favoritos" ON favoritos FOR SELECT USING (auth.uid() = cliente_id OR cliente_id IS NULL);
CREATE POLICY "Usuarios insertan sus propios favoritos" ON favoritos FOR INSERT WITH CHECK (auth.uid() = cliente_id OR cliente_id IS NULL);
CREATE POLICY "Usuarios eliminan sus propios favoritos" ON favoritos FOR DELETE USING (auth.uid() = cliente_id OR cliente_id IS NULL);

-- POLÍTICAS RLS PARA CARRITO (Asociados a auth.uid())
CREATE POLICY "Usuarios ven su propio carrito" ON carrito FOR SELECT USING (auth.uid() = cliente_id OR cliente_id IS NULL);
CREATE POLICY "Usuarios insertan en su propio carrito" ON carrito FOR INSERT WITH CHECK (auth.uid() = cliente_id OR cliente_id IS NULL);
CREATE POLICY "Usuarios actualizan su propio carrito" ON carrito FOR UPDATE USING (auth.uid() = cliente_id OR cliente_id IS NULL);
CREATE POLICY "Usuarios eliminan de su propio carrito" ON carrito FOR DELETE USING (auth.uid() = cliente_id OR cliente_id IS NULL);

-- ====================================================================
-- POBLADO DE DATOS SEMILLA INICIALES (SEED DATA)
-- ====================================================================

-- 1. Insertar Categorías
INSERT INTO categorias (nombre, slug, imagen) VALUES
('Tecnología', 'tecnologia', '/images/laptop.png'),
('Hogar', 'hogar', '/images/cafetera.jpg'),
('Cocina', 'cocina', '/images/cafetera.jpg');

-- 2. Insertar Productos Iniciales
INSERT INTO productos (nombre, categoria_id, precio, precio_anterior, descuento, stock, rating, reviews, envio, imagen, descripcion) VALUES
('Laptop Lenovo IdeaPad', 1, 699.00, 799.00, 13, 18, 4.9, 324, 'Gratis', '/images/laptop.png', 'Laptop Lenovo Core i7, 16GB RAM, SSD 512GB.'),
('Smartwatch Pro X', 1, 89.00, 119.00, 25, 12, 4.8, 180, 'Gratis', '/images/smartwatch.jpg', 'Reloj inteligente con monitor cardíaco y GPS.'),
('Cafetera Premium', 2, 59.00, 79.00, 20, 3, 4.7, 96, 'Gratis', '/images/cafetera.jpg', 'Cafetera eléctrica con capacidad para 12 tazas.'),
('Audífonos Bluetooth', 1, 45.00, 60.00, 25, 25, 4.6, 212, 'Gratis', '/images/laptop.png', 'Audífonos inalámbricos con cancelación de ruido.'),
('Sartén Antiadherente', 3, 39.00, 55.00, 29, 2, 4.5, 75, 'Gratis', '/images/cafetera.jpg', 'Sartén de aluminio con recubrimiento antiadherente.'),
('Mouse Gamer RGB', 1, 25.00, 35.00, 29, 40, 4.9, 430, 'Gratis', '/images/laptop.png', 'Mouse gamer RGB de alta precisión.');
