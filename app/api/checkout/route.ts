import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { LICENSED_STATES } from "@/lib/states";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanString(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim().slice(0, max);
  return trimmed || null;
}

export async function POST(req: NextRequest) {
  const priceId = process.env.STRIPE_PRICE_ID;
  if (!priceId || !process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Checkout isn't configured yet — missing Stripe environment variables." }, { status: 500 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const firstName = cleanString(body.firstName, 80);
  const lastName = cleanString(body.lastName, 80);
  const phone = cleanString(body.phone, 30);
  // Lowercased to match the account/login/portal lookups below, which all
  // search Stripe by email — Stripe's customer email filter is
  // case-sensitive, so a mixed-case email here would make this customer
  // unable to sign up or view their account later.
  const email = cleanString(body.email, 254)?.toLowerCase() ?? null;
  const states = Array.isArray(body.states)
    ? body.states.filter((s: unknown): s is string => typeof s === "string" && (LICENSED_STATES as readonly string[]).includes(s))
    : [];
  const agreedToPolicy = body.agreedToPolicy === true;

  if (!firstName || !lastName || !phone || !email || !EMAIL_RE.test(email) || states.length === 0) {
    return NextResponse.json(
      { error: "First name, last name, phone, a valid email, and at least one licensed state are required." },
      { status: 400 },
    );
  }
  // Re-checked server-side, not just in the form — a client can submit
  // straight to this endpoint without ever rendering the checkbox.
  if (!agreedToPolicy) {
    return NextResponse.json({ error: "You must agree to the Terms of Service to continue." }, { status: 400 });
  }

  const origin = req.nextUrl.origin;
  // Vercel sets this to the real client IP; recorded alongside the
  // agreement timestamp as evidence of consent to the no-refund policy,
  // for use if a chargeback is ever disputed.
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const policyAgreedAt = new Date().toISOString();

  // Stripe stores up to 500 characters per metadata value — a long state
  // list is still well within that, but truncate defensively rather than
  // let a future 50-state list silently fail the session creation.
  const statesValue = states.join(",").slice(0, 500);

  const metadata = {
    firstName,
    lastName,
    phone,
    states: statesValue,
    policyAgreedAt,
    policyAgreedIp: clientIp,
  };

  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    customer_email: email,
    success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/canceled`,
    metadata,
    subscription_data: { metadata },
    // Requires Stripe Tax turned on in the Dashboard (Settings → Tax) with
    // an origin address set, or Stripe rejects the session with a 400.
    automatic_tax: { enabled: true },
    billing_address_collection: "required",
  });

  if (!session.url) {
    return NextResponse.json({ error: "Stripe did not return a checkout URL." }, { status: 502 });
  }

  return NextResponse.json({ url: session.url });
}
