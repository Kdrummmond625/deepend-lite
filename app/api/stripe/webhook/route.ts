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

  if (!sig) {
    return NextResponse.json({ message: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("[WEBHOOK] Invalid signature:", err);
    return NextResponse.json({ message: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const userId =
      (session.client_reference_id as string | null) ||
      (session.metadata?.user_id as string | undefined);

    if (!userId) {
      console.warn("[WEBHOOK] checkout.session.completed missing userId");
      return NextResponse.json({ received: true });
    }

    // Customer can be a string id, a Customer object, or null (if Stripe didn’t create one)
    const customerId =
      typeof session.customer === "string"
        ? session.customer
        : session.customer?.id ?? null;

    // Email is usually here for Checkout; fallback to customer_email
    const customerEmail =
      session.customer_details?.email ?? session.customer_email ?? null;

    const payload = {
      user_id: userId,
      unlocked: true,
      stripe_customer_id: customerId, // keep if you still want it stored
      stripe_customer_email: customerEmail, // requires a text column in entitlements
      stripe_checkout_session_id: session.id,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabaseAdmin.from("entitlements").upsert(payload);

    if (error) {
      console.error("[WEBHOOK] supabase upsert error:", error);
    } else {
      console.log("[WEBHOOK] completed:", {
        userId,
        customerId,
        customerEmail,
        sessionId: session.id,
      });
    }
  }

  return NextResponse.json({ received: true });
}
