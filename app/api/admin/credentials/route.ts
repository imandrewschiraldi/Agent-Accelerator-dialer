import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { isAdminRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const email = req.nextUrl.searchParams.get("email")?.trim().toLowerCase() ?? "";
  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Stripe isn't configured yet." }, { status: 500 });
  }
  const stripeCustomers = await getStripe().customers.list({ email, limit: 1 });
  if (!stripeCustomers.data[0]) {
    return NextResponse.json({ error: "No Stripe customer found for that email." }, { status: 404 });
  }

  const db = getDb();
  // The customer may not have set a password yet — that's fine, admin
  // can still set their dialer login ahead of time, keyed by email.
  const { data: customer } = await db.from("customers").select("email, first_name, last_name").eq("email", email).maybeSingle();
  const { data: creds } = await db
    .from("dialer_credentials")
    .select("dialer_url, username, password, updated_at")
    .eq("email", email)
    .maybeSingle();

  return NextResponse.json({ email, customer: customer ?? null, credentials: creds ?? null });
}

export async function POST(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const dialerUrl = typeof body?.dialerUrl === "string" ? body.dialerUrl.trim().slice(0, 500) : "";
  const username = typeof body?.username === "string" ? body.username.trim().slice(0, 254) : "";
  const password = typeof body?.password === "string" ? body.password.slice(0, 254) : "";

  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Stripe isn't configured yet." }, { status: 500 });
  }
  const stripeCustomers = await getStripe().customers.list({ email, limit: 1 });
  if (!stripeCustomers.data[0]) {
    return NextResponse.json({ error: "No Stripe customer found for that email." }, { status: 404 });
  }

  const db = getDb();
  const { error } = await db.from("dialer_credentials").upsert({
    email,
    dialer_url: dialerUrl || null,
    username: username || null,
    password: password || null,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return NextResponse.json({ error: "Could not save credentials." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
