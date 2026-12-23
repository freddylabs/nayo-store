import Stripe from "stripe";
import type { Order, OrderAddress } from "@/app/lib/site-data";
import {
  addOrder,
  claimAdminNotice,
  claimReceipt,
  createOrderNumber,
  getOrder,
  markCheckoutClosed,
  markOrderPaid,
  recordRefund,
  releaseAdminNotice,
  releaseReceipt,
} from "@/app/lib/store";
import { hasDatabase } from "@/app/lib/db";
import { sendEmail } from "@/app/lib/email";
import { renderAdminOrderEmail } from "@/app/lib/admin-order-email";
import { getAdminEmail } from "@/app/lib/admin-auth";
import { emailBaseUrl, renderReceiptEmail } from "@/app/lib/receipt-email";
import { ensureCustomer, pinLinkUrl, type Customer } from "@/app/lib/customers";

export type CustomerSummary = { id: string; hasPin: boolean };

export type CheckoutOutcome =
  | {
      state: "paid";
      order: Order;
      customer: CustomerSummary | null;
      /** Something was not saved or emailed; the webhook asks Stripe to try again. */
      incomplete: boolean;
    }
  | { state: "processing"; order: Order; customer: CustomerSummary | null }
  | { state: "unpaid"; order: Order }
  | { state: "not_found" }
  | { state: "unconfigured" };

export function stripeClient(): Stripe | null {
  const secret = process.env.STRIPE_SECRET_KEY;
  return secret ? new Stripe(secret) : null;
}

async function attempt<T>(label: string, task: () => Promise<T>): Promise<T | null> {
  try {
    return await task();
  } catch (error) {
    console.error(`[checkout] ${label} failed`, error);
    return null;
  }
}

function parseAddress(raw?: string): OrderAddress | undefined {
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as OrderAddress;
  } catch {
    return undefined;
  }
}

/** Rebuilds an order from Stripe when it was never saved locally. */
function orderFromSession(session: Stripe.Checkout.Session): Order {
  const meta = session.metadata ?? {};
  const lines = session.line_items?.data ?? [];
  const deliveryLine = lines.find((line) => line.description === "Delivery fee");
  const items = lines
    .filter((line) => line !== deliveryLine)
    .map((line) => ({
      name: line.description ?? "Item",
      qty: line.quantity ?? 1,
      price: (line.price?.unit_amount ?? 0) / 100,
    }));
  const deliveryFee = (deliveryLine?.amount_total ?? 0) / 100;
  const total = (session.amount_total ?? 0) / 100;

  return {
    id: session.id,
    orderNumber: meta.orderNumber || createOrderNumber(session.id),
    createdAt: new Date(session.created * 1000).toISOString(),
    customerName: meta.customerName || session.customer_details?.name || "Customer",
    email: session.customer_details?.email || session.customer_email || "",
    phone: meta.phone || session.customer_details?.phone || "",
    fulfillment: meta.fulfillment === "delivery" ? "delivery" : "pickup",
    address: parseAddress(meta.address),
    items,
    subtotal: total - deliveryFee,
    deliveryFee,
    total,
    status: "to_send",
    paymentStatus: "pending",
  };
}

/** Returns false when the email should be tried again later. */
async function sendReceiptOnce(order: Order, customer: Customer | null): Promise<boolean> {
  if (!order.email) return true;
  // If the store is unreachable, fall back on Resend's idempotency key to avoid duplicates.
  const claimed = (await attempt("claim receipt", () => claimReceipt(order.id))) ?? true;
  if (!claimed) return true;

  const base = emailBaseUrl();
  const { subject, html, text } = renderReceiptEmail(order, {
    baseUrl: base,
    account: customer
      ? {
          customerId: customer.id,
          pinUrl: customer.pinHash ? undefined : pinLinkUrl(customer, base),
        }
      : undefined,
  });
  const result = await sendEmail({
    to: order.email,
    subject,
    html,
    text,
    idempotencyKey: `nayo-receipt-${order.id}`,
  });

  if (!result.sent) {
    if (!result.skipped) console.error("[checkout] receipt email failed", result.error);
    await attempt("release receipt", () => releaseReceipt(order.id));
  }
  return result.sent || result.skipped === true || !result.retry;
}

/** Returns false when the email should be tried again later. */
async function sendAdminNoticeOnce(order: Order): Promise<boolean> {
  const claimed =
    (await attempt("claim admin notice", () => claimAdminNotice(order.id))) ?? true;
  if (!claimed) return true;

  const { subject, html, text } = renderAdminOrderEmail(order);
  const result = await sendEmail({
    to: getAdminEmail(),
    subject,
    html,
    text,
    replyTo: order.email || undefined,
    idempotencyKey: `nayo-admin-order-${order.id}`,
  });

  if (!result.sent) {
    if (!result.skipped) console.error("[checkout] admin order email failed", result.error);
    await attempt("release admin notice", () => releaseAdminNotice(order.id));
  }
  return result.sent || result.skipped === true || !result.retry;
}

/** Loads the order for a session, rebuilding and saving it from Stripe if it is missing. */
async function loadOrder(session: Stripe.Checkout.Session): Promise<Order> {
  const existing = await attempt("load order", () => getOrder(session.id));
  if (existing) return existing;
  const rebuilt = orderFromSession(session);
  await attempt("save order", () => addOrder(rebuilt));
  return rebuilt;
}

/**
 * Confirms a Checkout Session with Stripe, marks the order paid, and emails
 * the customer receipt and the admin summary once each. Safe to call
 * repeatedly from the success page and webhook.
 */
export async function finalizeCheckout(sessionId: string): Promise<CheckoutOutcome> {
  const stripe = stripeClient();
  if (!stripe) return { state: "unconfigured" };

  const session = await attempt("retrieve session", () =>
    stripe.checkout.sessions.retrieve(sessionId, { expand: ["line_items"] })
  );
  if (!session) return { state: "not_found" };

  const order = await loadOrder(session);

  if (session.payment_status === "unpaid") {
    if (session.status !== "complete") return { state: "unpaid", order };
    const pending = order.email
      ? await attempt("ensure customer", () => ensureCustomer(order.email))
      : null;
    return { state: "processing", order, customer: summarize(pending) };
  }

  const saved = await attempt("mark paid", () => markOrderPaid(session.id));
  if (!saved && !hasDatabase() && process.env.NODE_ENV === "production") {
    console.error(
      `[checkout] PAID ORDER NOT SAVED ${order.orderNumber}: DATABASE_URL is not set`
    );
  }
  const paid =
    saved ??
    ({ ...order, paymentStatus: "paid", paidAt: new Date().toISOString() } as Order);

  const customer = paid.email
    ? await attempt("ensure customer", () => ensureCustomer(paid.email))
    : null;
  const [receiptDone, noticeDone] = await Promise.all([
    sendReceiptOnce(paid, customer),
    sendAdminNoticeOnce(paid),
  ]);
  // Without a database there is nowhere to save, so asking Stripe again would not help.
  const unsaved = !saved && hasDatabase();
  return {
    state: "paid",
    order: paid,
    customer: summarize(customer),
    incomplete: unsaved || !receiptDone || !noticeDone,
  };
}

/** Closes the saved order for a checkout that expired or whose payment failed. */
export async function closeCheckout(sessionId: string, status: "expired" | "failed") {
  await markCheckoutClosed(sessionId, status);
}

/** Records a refund made in Stripe. Charges that did not come from this shop are ignored. */
export async function applyRefund(stripe: Stripe, charge: Stripe.Charge) {
  const intent =
    typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
  if (!intent) return;
  const sessions = await stripe.checkout.sessions.list({
    payment_intent: intent,
    limit: 1,
    expand: ["data.line_items"],
  });
  const session = sessions.data[0];
  if (!session) return;
  const order = await loadOrder(session);
  const updated = await recordRefund(session.id, charge.amount_refunded / 100);
  if (!updated && hasDatabase()) throw new Error(`Refund not saved for ${order.orderNumber}`);
}

/** Sends the receipt and admin summary for a paid order if they have not gone out. */
export async function sendMissingEmails(order: Order): Promise<boolean> {
  const customer = order.email
    ? await attempt("ensure customer", () => ensureCustomer(order.email))
    : null;
  const [receiptDone, noticeDone] = await Promise.all([
    sendReceiptOnce(order, customer),
    sendAdminNoticeOnce(order),
  ]);
  return receiptDone && noticeDone;
}

function summarize(customer: Customer | null): CustomerSummary | null {
  return customer ? { id: customer.id, hasPin: Boolean(customer.pinHash) } : null;
}
