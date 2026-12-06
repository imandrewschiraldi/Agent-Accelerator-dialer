import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Billing isn't configured yet — missing Stripe environment variables." }, { status: 500 });
  }

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().slice(0, 254) : "";

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Enter the email address you used at checkout." }, { status: 400 });
  }

  const stripe = getStripe();
  const customers = await stripe.customers.list({ email, limit: 1 });
  const customer = customers.data[0];

  if (!customer) {
    return NextResponse.json(
      { error: "We couldn't find a subscription for that email. Double-check it matches the one you checked out with." },
      { status: 404 },
    );
  }

  const origin = req.nextUrl.origin;

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: customer.id,
      return_url: `${origin}/manage`,
    });
    return NextResponse.json({ url: session.url });
  } catch {
    return NextResponse.json(
      { error: "The billing portal isn't configured yet. Enable it in the Stripe Dashboard under Settings → Billing → Customer portal." },
      { status: 500 },
    );
  }
}
