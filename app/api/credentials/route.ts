import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCustomerIdFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const customerId = getCustomerIdFromRequest(req);
  if (!customerId) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const db = getDb();
  const { data } = await db
    .from("dialer_credentials")
    .select("dialer_url, username, password")
    .eq("customer_id", customerId)
    .maybeSingle();

  if (!data || (!data.dialer_url && !data.username && !data.password)) {
    return NextResponse.json({ ready: false });
  }

  return NextResponse.json({ ready: true, dialerUrl: data.dialer_url, username: data.username, password: data.password });
}
