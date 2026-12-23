import type Stripe from "stripe";
import { NextResponse } from "next/server";
import {
  applyRefund,
  closeCheckout,
  finalizeCheckout,
  stripeClient,
} from "@/app/lib/fulfill";

/** Applies one Stripe event. Throws when Stripe should send it again later. */
async function handle(stripe: Stripe, event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const outcome = await finalizeCheckout(event.data.object.id);
      if (outcome.state === "not_found" || outcome.state === "unconfigured") {
        throw new Error(outcome.state);
      }
      if (outcome.state === "paid" && outcome.incomplete) {
        throw new Error(`${outcome.order.orderNumber} was not fully saved or emailed`);
      }
      return;
    }
    case "checkout.session.expired":
      return closeCheckout(event.data.object.id, "expired");
    case "checkout.session.async_payment_failed":
      return closeCheckout(event.data.object.id, "failed");
    case "charge.refunded":
      return applyRefund(stripe, event.data.object);
  }
}

export async function POST(request: Request) {
  const stripe = stripeClient();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return NextResponse.json(
      { error: "Stripe webhook is not configured." },
      { status: 503 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    await handle(stripe, event);
  } catch (error) {
    // A non-2xx response makes Stripe send the event again, for up to three days.
    console.error(`[webhook] ${event.type} ${event.id} will be retried`, error);
    return NextResponse.json({ error: "Please retry." }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
