import Stripe from "stripe";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
  const body = await req.text();
  const sig = (await headers()).get("stripe-signature");

  if (!sig) return NextResponse.json({ message: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
      
    );
  } catch {
    return NextResponse.json({ message: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const userId =
      (session.client_reference_id as string | null) ||
      (session.metadata?.user_id as string | undefined);

    if (userId) {
      await supabaseAdmin.from("entitlements").upsert({
        user_id: userId,
        unlocked: true,
        stripe_customer_id: typeof session.customer === "string" ? session.customer : null,
        stripe_checkout_session_id: session.id,
        updated_at: new Date().toISOString(),
        
      });
      console.log("[WEBHOOK] completed for user:", userId);

    }
  }

  return NextResponse.json({ received: true });
}
