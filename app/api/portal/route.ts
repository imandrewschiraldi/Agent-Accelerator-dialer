import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { getDb } from "@/lib/db";
import { getCustomerIdFromRequest } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Billing isn't configured yet — missing Stripe environment variables." }, { status: 500 });
  }

  const customerId = getCustomerIdFromRequest(req);
  if (!customerId) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const db = getDb();
  const { data: account } = await db.from("customers").select("email").eq("id", customerId).maybeSingle();
  if (!account) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }
  const email = account.email as string;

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
