import { NextResponse } from "next/server";
import { isAdminRequest } from "@/app/lib/admin-auth";
import { emailConfigured } from "@/app/lib/email";
import { sendMissingEmails } from "@/app/lib/fulfill";
import { isOrderPaid } from "@/app/lib/site-data";
import { getOrder } from "@/app/lib/store";

/** Sends the receipt for a paid order whose email did not go out. */
export async function POST(request: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  if (typeof body?.id !== "string") {
    return NextResponse.json({ error: "Order id is required." }, { status: 400 });
  }
  const order = await getOrder(body.id);
  if (!order || !isOrderPaid(order)) {
    return NextResponse.json({ error: "Paid order not found." }, { status: 404 });
  }
  if (!emailConfigured()) {
    return NextResponse.json({ error: "Email is not set up yet." }, { status: 503 });
  }
  await sendMissingEmails(order);
  const fresh = (await getOrder(order.id)) ?? order;
  if (!fresh.receiptSentAt) {
    return NextResponse.json(
      { error: "The receipt could not be sent. Check the customer's email address.", order: fresh },
      { status: 502 }
    );
  }
  return NextResponse.json({ order: fresh });
}
