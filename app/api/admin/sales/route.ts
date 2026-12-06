import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdminRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const db = getDb();
  const { data, error } = await db.from("sales").select("*").order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Could not load sales." }, { status: 500 });
  }

  return NextResponse.json({ sales: data ?? [] });
}

export async function PATCH(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  const handled = body?.handled === true;

  if (!id) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const db = getDb();
  const { error } = await db
    .from("sales")
    .update({ handled_at: handled ? new Date().toISOString() : null })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: "Could not update sale." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
