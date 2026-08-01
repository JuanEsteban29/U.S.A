import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { orderData, items, origin } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "El carrito está vacío" }, { status: 400 });
    }

    // 1. Inserción de orden en Supabase con estado_pago = 'Pendiente de Pago'
    let { data: pedido, error: pedidoError } = await supabase
      .from("pedidos")
      .insert({
        numero_orden: orderData.numeroOrden,
        cliente_id: orderData.cliente_id || null,
        nombre_cliente: orderData.nombreCompleto,
        email: orderData.email,
        telefono: orderData.telefono,
        direccion: orderData.direccion,
        ciudad: orderData.ciudad,
        pais: orderData.pais || "Chile",
        codigo_postal: orderData.codigoPostal,
        referencia: orderData.referencia || null,
        subtotal: orderData.subtotal,
        impuestos: 0,
        envio: orderData.envio || 0,
        total: orderData.total,
        estado: "Pendiente",
        estado_pago: "Pendiente de Pago",
        metodo_pago: "stripe",
        notas_pedido: orderData.notasPedido || null,
      })
      .select()
      .single();

    // Fallback por si la columna estado_pago aún no existe en Supabase
    if (pedidoError && (pedidoError.code === "PGRST204" || pedidoError.message?.includes("estado_pago"))) {
      const resFb = await supabase
        .from("pedidos")
        .insert({
          numero_orden: orderData.numeroOrden,
          cliente_id: orderData.cliente_id || null,
          nombre_cliente: orderData.nombreCompleto,
          email: orderData.email,
          telefono: orderData.telefono,
          direccion: orderData.direccion,
          ciudad: orderData.ciudad,
          pais: orderData.pais || "Chile",
          codigo_postal: orderData.codigoPostal,
          referencia: orderData.referencia || null,
          subtotal: orderData.subtotal,
          impuestos: 0,
          envio: orderData.envio || 0,
          total: orderData.total,
          estado: "Pendiente",
          metodo_pago: "stripe",
          notas_pedido: orderData.notasPedido || null,
        })
        .select()
        .single();

      pedido = resFb.data;
      pedidoError = resFb.error;
    }

    if (pedidoError) {
      console.error("Error al registrar pedido antes de Stripe:", pedidoError);
      return NextResponse.json({ error: "Error creando orden en Supabase" }, { status: 500 });
    }

    // 2. Registrar detalle de productos
    const detalles = items.map((item: any) => ({
      pedido_id: pedido.id,
      producto_id: item.id,
      nombre_producto: item.nombre,
      precio_unitario: item.precio,
      cantidad: item.cantidad,
      subtotal: item.precio * item.cantidad,
    }));

    await supabase.from("detalle_pedidos").insert(detalles);

    // 3. Formatear items para Stripe Checkout
    const lineItems = items.map((item: any) => ({
      price_data: {
        currency: "clp",
        product_data: {
          name: item.nombre,
          images: item.imagen ? [item.imagen] : [],
        },
        unit_amount: Math.round(Number(item.precio)),
      },
      quantity: item.cantidad,
    }));

    const baseUrl = origin || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    // 4. Crear Sesión de Stripe Checkout
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      customer_email: orderData.email,
      success_url: `${baseUrl}/pedido-exitoso?session_id={CHECKOUT_SESSION_ID}&numero_orden=${orderData.numeroOrden}`,
      cancel_url: `${baseUrl}/checkout?cancelado=true`,
      metadata: {
        pedido_id: pedido.id,
        numero_orden: orderData.numeroOrden,
      },
    });

    // 5. Intentar guardar stripe_session_id en el pedido
    try {
      await supabase
        .from("pedidos")
        .update({ stripe_session_id: session.id })
        .eq("id", pedido.id);
    } catch (e) {
      console.warn("Aviso guardando stripe_session_id:", e);
    }

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (error: any) {
    console.error("Error en API Route de Stripe Checkout:", error);
    return NextResponse.json(
      { error: error?.message || "Error al procesar la sesión de Stripe" },
      { status: 500 }
    );
  }
}
