import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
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
    // TODO: this is the place to persist the signup (a database row, a
    // CRM push, a Slack/email notification to the sales team) — logging
    // alone won't survive past Vercel's function logs.
  }

  if (event.type === "invoice.payment_failed") {
    const invoice = event.data.object as Stripe.Invoice;
    console.log("Subscription invoice payment failed:", {
      customerEmail: invoice.customer_email,
      subscriptionId: invoice.subscription,
      attemptCount: invoice.attempt_count,
      nextPaymentAttempt: invoice.next_payment_attempt,
    });
    // TODO: notify the customer and/or the sales team — Stripe's own
    // Smart Retries will keep retrying the card, but a failed-payment
    // state is worth surfacing somewhere more visible than function logs.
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
    // TODO: this is the moment to actually revoke dialer access — e.g.
    // deactivate the customer's ClosrTech login, since billing has
    // definitively ended (not just "will cancel at period end").
  }

  return NextResponse.json({ received: true });
}
