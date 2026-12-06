// Best-effort admin notification email via Resend. Silently does nothing
// if RESEND_API_KEY / ADMIN_EMAIL aren't configured yet, and never throws —
// a notification failure should never break the request that triggered it
// (a webhook delivery, a ticket submission, a sale submission).
export async function sendAdminEmail(subject: string, text: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ADMIN_EMAIL;
  if (!apiKey || !to) return;

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Agent Accelerator.OS <onboarding@resend.dev>",
        to: [to],
        subject,
        text,
      }),
    });
  } catch {
    // Ignored on purpose — see comment above.
  }
}
