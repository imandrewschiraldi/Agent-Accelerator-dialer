import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCustomerIdFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const customerId = getCustomerIdFromRequest(req);
  if (!customerId) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const db = getDb();
  const { data: row } = await db
    .from("customers")
    .select("email, first_name, last_name")
    .eq("id", customerId)
    .maybeSingle();

  if (!row) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  return NextResponse.json({ email: row.email, firstName: row.first_name, lastName: row.last_name });
}
