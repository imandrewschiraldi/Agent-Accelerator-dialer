import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { sendAdminEmail } from "@/lib/email";
import type Stripe from "stripe";

// Stripe signs the raw request body, so this route must read the body as
// text (not JSON) before verifying — Next's default body parsing would
// otherwise reformat it and break the signature check.
export async function POST(req: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret || !process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Stripe environment variables are not set." }, { status: 500 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  const payload = await req.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (err) {
    return NextResponse.json({ error: `Signature verification failed: ${(err as Error).message}` }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    // The intake form's answers travel here as metadata, set when the
    // session was created in app/api/checkout/route.ts.
    const { firstName, lastName, phone, states, policyAgreedAt, policyAgreedIp } = session.metadata ?? {};
    console.log("New dialer signup completed:", {
      firstName,
      lastName,
      phone,
      states,
      email: session.customer_email,
      subscriptionId: session.subscription,
      policyAgreedAt,
      policyAgreedIp,
    });

    await sendAdminEmail(
      `New signup: ${firstName ?? ""} ${lastName ?? ""}`.trim(),
      [
        "A new subscription just completed checkout. Go buy their seat on ClosrTech and set their dialer credentials in /admin/credentials.",
        "",
        `Name: ${firstName ?? "—"} ${lastName ?? ""}`,
        `Email: ${session.customer_email ?? "—"}`,
        `Phone: ${phone ?? "—"}`,
        `States: ${states ?? "—"}`,
        `Subscription: ${session.subscription ?? "—"}`,
      ].join("\n"),
    );
  }

  if (event.type === "invoice.payment_failed") {
    const invoice = event.data.object as Stripe.Invoice;
    console.log("Subscription invoice payment failed:", {
      customerEmail: invoice.customer_email,
      subscriptionId: invoice.subscription,
      attemptCount: invoice.attempt_count,
      nextPaymentAttempt: invoice.next_payment_attempt,
    });

    await sendAdminEmail(
      `Payment failed: ${invoice.customer_email ?? "unknown customer"}`,
      [
        "A subscription invoice payment just failed. Stripe will keep retrying automatically (Smart Retries).",
        "",
        `Customer: ${invoice.customer_email ?? "—"}`,
        `Subscription: ${invoice.subscription ?? "—"}`,
        `Attempt: ${invoice.attempt_count ?? "—"}`,
        `Next retry: ${invoice.next_payment_attempt ? new Date(invoice.next_payment_attempt * 1000).toLocaleString() : "—"}`,
      ].join("\n"),
    );
  }

  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object as Stripe.Subscription;
    const { firstName, lastName } = subscription.metadata ?? {};
    console.log("Subscription canceled/ended:", {
      subscriptionId: subscription.id,
      customerId: subscription.customer,
      firstName,
      lastName,
      canceledAt: subscription.canceled_at,
      endedAt: subscription.ended_at,
    });

    // There's no ClosrTech API to call here, so the realistic version of
    // "revoke access on cancellation" is: tell the admin the moment
    // billing has definitively ended, so they go disable that login.
    await sendAdminEmail(
      `Cancellation — revoke dialer access: ${firstName ?? ""} ${lastName ?? ""}`.trim(),
      [
        "This subscription has ended (not just \"will cancel at period end\" — billing has actually stopped). Go disable this customer's ClosrTech login now.",
        "",
        `Name: ${firstName ?? "—"} ${lastName ?? ""}`,
        `Subscription: ${subscription.id}`,
        `Stripe customer: ${subscription.customer}`,
      ].join("\n"),
    );
  }

  return NextResponse.json({ received: true });
}
