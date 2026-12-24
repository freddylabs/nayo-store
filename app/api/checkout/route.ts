import { createHash, randomUUID } from "crypto";
import type Stripe from "stripe";
import { NextResponse } from "next/server";
import { getDeliveryFee } from "@/app/lib/checkout";
import { deliveryProblem, stateCode } from "@/app/lib/delivery-area";
import { addOrder, createOrderNumber, getCatalog } from "@/app/lib/store";
import { stripeClient } from "@/app/lib/fulfill";
import { COMING_SOON } from "@/app/lib/launch";
import { priceCart, type CartLineRequest } from "@/app/lib/pricing";
import { siteOrigin } from "@/app/lib/site-url";

const MAX_LINES = 40;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

/** Trimmed single-line text, or "" when the value is missing, too long or not text. */
function text(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : "";
}

export async function POST(request: Request) {
  const stripe = stripeClient();
  if (!stripe) {
    console.error("[checkout] STRIPE_SECRET_KEY is not set");
    return fail("Online payment is not available right now. Please call us to order.", 503);
  }

  // No real payments before launch. Test keys still work, so checkout can be tried out.
  if (COMING_SOON && !/^[sr]k_test_/.test(process.env.STRIPE_SECRET_KEY ?? "")) {
    return fail("We open soon, so we are not taking orders yet. You have not been charged.", 503);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return fail("Invalid request.");
  }
  if (!body || typeof body !== "object") return fail("Invalid request.");

  if (!Array.isArray(body.items) || !body.items.length) return fail("Your cart is empty.");
  if (body.items.length > MAX_LINES) {
    return fail("Your cart has too many items. Please call us for large orders.");
  }
  const customerName = text(body.customerName, 120);
  if (!customerName) return fail("Enter your full name, up to 120 characters.");
  const email = text(body.email, 254);
  if (!EMAIL.test(email)) return fail("Enter a valid email address.");
  const phone = text(body.phone, 40);
  if (!phone) return fail("Enter a phone number so we can reach you.");
  const fulfillment = body.fulfillment;
  if (fulfillment !== "delivery" && fulfillment !== "pickup") {
    return fail("Choose delivery or pickup.");
  }

  let catalog: Awaited<ReturnType<typeof getCatalog>>;
  try {
    catalog = await getCatalog();
  } catch (error) {
    console.error("[checkout] could not load the catalog", error);
    return fail("We could not start checkout. You have not been charged. Please try again shortly.", 503);
  }

  const priced = priceCart(body.items as CartLineRequest[], catalog);
  if ("error" in priced) return fail(priced.error);
  const items = priced.items;

  let address: { line1: string; city: string; region: string; postalCode: string } | undefined;
  if (fulfillment === "delivery") {
    const raw = (body.address ?? {}) as Record<string, unknown>;
    const region = text(raw.region, 40);
    address = {
      line1: text(raw.line1, 160),
      city: text(raw.city, 80),
      region: stateCode(region) ?? region,
      postalCode: text(raw.postalCode, 10),
    };
    if (!address.line1 || !address.city || !address.region || !address.postalCode) {
      return fail("Enter your full delivery address.");
    }
    const problem = deliveryProblem(address, items.some((item) => item.category === "food"));
    if (problem) return fail(problem);
  }

  const cents = (value: number) => Math.round(value * 100) / 100;
  const subtotal = cents(items.reduce((sum, item) => sum + item.price * item.qty, 0));
  const deliveryFee = getDeliveryFee(subtotal, fulfillment);
  const origin = siteOrigin(request);

  // The same attempt with the same details reuses one Stripe session and one order.
  const attemptId =
    typeof body.attemptId === "string" && /^[\w-]{16,64}$/.test(body.attemptId)
      ? body.attemptId
      : randomUUID();
  const attemptKey = createHash("sha256")
    .update(
      JSON.stringify([attemptId, origin, items, fulfillment, customerName, email, phone, address, deliveryFee])
    )
    .digest("hex");
  const orderNumber = createOrderNumber(attemptKey);

  const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((item) => ({
    quantity: item.qty,
    price_data: {
      currency: "usd",
      unit_amount: Math.round(item.price * 100),
      product_data: {
        name: item.note ? `${item.name}, ${item.note}` : item.name,
      },
    },
  }));
  if (deliveryFee > 0) {
    line_items.push({
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: Math.round(deliveryFee * 100),
        product_data: { name: "Delivery fee" },
      },
    });
  }

  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        customer_email: email,
        line_items,
        success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/checkout`,
        metadata: {
          orderNumber,
          fulfillment,
          customerName,
          phone,
          address: address ? JSON.stringify(address) : "",
          productIds: items.map((i) => i.productId).join(",").slice(0, 500),
        },
      },
      { idempotencyKey: `nayo-checkout-${attemptKey}` }
    );
  } catch (error) {
    console.error("[checkout] Stripe refused the session", error);
    return fail("We could not reach our payment provider. You have not been charged. Please try again.", 502);
  }
  if (!session.url) {
    return fail("We could not start checkout. You have not been charged. Please try again.", 502);
  }

  try {
    await addOrder({
      id: session.id,
      orderNumber,
      createdAt: new Date().toISOString(),
      customerName,
      email,
      phone,
      fulfillment,
      address,
      items: items.map((item) => ({
        name: item.name,
        qty: item.qty,
        price: item.price,
        note: item.note,
        image: item.image,
      })),
      subtotal,
      deliveryFee,
      total: cents(subtotal + deliveryFee),
      status: "to_send",
      paymentStatus: "pending",
    });
  } catch (error) {
    // Payment must still go through; the order is rebuilt from Stripe once paid.
    console.error("[checkout] could not save pending order", error);
  }

  return NextResponse.json({ url: session.url });
}
