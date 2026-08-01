import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
    } else {
      // Modo desarrollo / evento parseado directamente si secret no está configurado aún
      event = JSON.parse(body);
    }
  } catch (err: any) {
    console.error(`Error de verificación de Webhook de Stripe: ${err.message}`);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // Manejo de Eventos de Stripe
  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as any;
        const pedidoId = session.metadata?.pedido_id;
        const numeroOrden = session.metadata?.numero_orden;

        const updatePayload = {
          estado_pago: "Pagado",
          stripe_session_id: session.id,
          stripe_payment_intent_id: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id || null,
          fecha_pago: new Date().toISOString(),
          estado: "Procesando",
        };

        if (pedidoId) {
          await supabase.from("pedidos").update(updatePayload).eq("id", pedidoId);
        } else if (numeroOrden) {
          await supabase.from("pedidos").update(updatePayload).eq("numero_orden", numeroOrden);
        }
        break;
      }

      case "payment_intent.succeeded": {
        const paymentIntent = event.data.object as any;
        await supabase
          .from("pedidos")
          .update({
            estado_pago: "Pagado",
            stripe_payment_intent_id: paymentIntent.id,
            fecha_pago: new Date().toISOString(),
          })
          .eq("stripe_payment_intent_id", paymentIntent.id);
        break;
      }

      case "payment_intent.payment_failed": {
        const paymentIntent = event.data.object as any;
        await supabase
          .from("pedidos")
          .update({ estado_pago: "Fallido" })
          .eq("stripe_payment_intent_id", paymentIntent.id);
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error("Error procesando Webhook de Stripe:", err);
    return NextResponse.json({ error: "Error interno en handler de Webhook" }, { status: 500 });
  }
}
