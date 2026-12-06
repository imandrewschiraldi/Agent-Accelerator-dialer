import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const email = req.nextUrl.searchParams.get("email")?.trim().toLowerCase() ?? "";
  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }

  const db = getDb();
  const { data: customer } = await db.from("customers").select("id, email, first_name, last_name").eq("email", email).maybeSingle();
  if (!customer) {
    return NextResponse.json({ error: "No account found for that email." }, { status: 404 });
  }

  const { data: creds } = await db
    .from("dialer_credentials")
    .select("dialer_url, username, password, updated_at")
    .eq("customer_id", customer.id)
    .maybeSingle();

  return NextResponse.json({ customer, credentials: creds ?? null });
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

  const db = getDb();
  const { data: customer } = await db.from("customers").select("id").eq("email", email).maybeSingle();
  if (!customer) {
    return NextResponse.json({ error: "No account found for that email." }, { status: 404 });
  }

  const { error } = await db.from("dialer_credentials").upsert({
    customer_id: customer.id,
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
