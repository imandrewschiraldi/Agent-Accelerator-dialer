import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { getDb } from "@/lib/db";
import { getCustomerIdFromRequest } from "@/lib/auth";

function fmtDate(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

function fmtMoney(amount: number | null, currency: string): string {
  if (amount === null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase() }).format(amount / 100);
}

export async function GET(req: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Account lookup isn't configured yet — missing Stripe environment variables." }, { status: 500 });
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
      { error: "We couldn't find an account for that email. Double-check it matches the one you checked out with." },
      { status: 404 },
    );
  }

  const subs = await stripe.subscriptions.list({
    customer: customer.id,
    status: "all",
    limit: 10,
    expand: ["data.items.data.price"],
  });

  const subscriptions = subs.data
    .sort((a, b) => b.created - a.created)
    .map((sub) => {
      const item = sub.items.data[0];
      const price = item?.price;
      const meta = sub.metadata || {};
      return {
        id: sub.id,
        status: sub.status,
        cancelAtPeriodEnd: sub.cancel_at_period_end,
        currentPeriodEnd: sub.current_period_end ? fmtDate(sub.current_period_end) : null,
        started: fmtDate(sub.created),
        amount: price ? fmtMoney(price.unit_amount, price.currency) : "—",
        interval: price?.recurring?.interval ?? null,
        states: meta.states ? meta.states.split(",") : [],
        firstName: meta.firstName ?? null,
        lastName: meta.lastName ?? null,
        phone: meta.phone ?? null,
      };
    });

  const latestMeta = subscriptions.find((s) => s.firstName) ?? null;

  return NextResponse.json({
    email: customer.email,
    memberSince: fmtDate(customer.created),
    firstName: latestMeta?.firstName ?? null,
    lastName: latestMeta?.lastName ?? null,
    subscriptions,
  });
}
