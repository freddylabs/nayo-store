type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  idempotencyKey?: string;
};

export type EmailResult =
  | { sent: true; id: string }
  | { sent: false; skipped: true }
  | { sent: false; skipped?: false; error: string; retry: boolean };

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info(`[email] RESEND_API_KEY not set, skipped "${message.subject}"`);
    return { sent: false, skipped: true };
  }

  let res: Response;
  try {
    res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(10_000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        ...(message.idempotencyKey
          ? { "Idempotency-Key": message.idempotencyKey }
          : {}),
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "Nayo <orders@nayo.market>",
        reply_to: message.replyTo || process.env.EMAIL_REPLY_TO || "info@nayo.market",
        to: [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
      }),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Could not reach Resend";
    return { sent: false, error: reason, retry: true };
  }

  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    name?: string;
    message?: string;
  };
  // Resend already accepted an earlier email with this key, so the customer has it.
  if (data.name === "invalid_idempotent_request") return { sent: true, id: "duplicate" };
  if (!res.ok || !data.id) {
    return {
      sent: false,
      error: data.message || `Resend returned ${res.status}`,
      // 400 and 422 mean the message itself was refused; sending it again cannot help.
      retry: res.status !== 400 && res.status !== 422,
    };
  }
  return { sent: true, id: data.id };
}
