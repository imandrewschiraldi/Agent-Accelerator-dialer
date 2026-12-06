import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getStripe } from "@/lib/stripe";
import { getDb } from "@/lib/db";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY || !process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY || !process.env.SESSION_SECRET) {
    return NextResponse.json({ error: "Account creation isn't configured yet." }, { status: 500 });
  }

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase().slice(0, 254) : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const db = getDb();
  const { data: existing } = await db.from("customers").select("id").eq("email", email).maybeSingle();
  if (existing) {
    return NextResponse.json({ error: "An account already exists for that email. Log in instead." }, { status: 409 });
  }

  const stripe = getStripe();
  const customers = await stripe.customers.list({ email, limit: 1 });
  const stripeCustomer = customers.data[0];
  if (!stripeCustomer) {
    return NextResponse.json(
      { error: "We couldn't find a subscription for that email. Double-check it matches the one you checked out with." },
      { status: 404 },
    );
  }

  const subs = await stripe.subscriptions.list({ customer: stripeCustomer.id, status: "all", limit: 1 });
  const meta = subs.data[0]?.metadata ?? {};

  const passwordHash = await bcrypt.hash(password, 10);
  const { data: row, error } = await db
    .from("customers")
    .insert({
      email,
      password_hash: passwordHash,
      first_name: meta.firstName ?? null,
      last_name: meta.lastName ?? null,
      stripe_customer_id: stripeCustomer.id,
    })
    .select("id")
    .single();

  if (error || !row) {
    return NextResponse.json({ error: "Something went wrong creating your account. Please try again." }, { status: 500 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, createSessionToken(row.id as string), sessionCookieOptions());
  return res;
}
