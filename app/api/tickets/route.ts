import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCustomerIdFromRequest } from "@/lib/auth";
import { sendAdminEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  const customerId = getCustomerIdFromRequest(req);
  if (!customerId) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const subject = typeof body?.subject === "string" ? body.subject.trim().slice(0, 200) : "";
  const message = typeof body?.message === "string" ? body.message.trim().slice(0, 4000) : "";

  if (!subject || !message) {
    return NextResponse.json({ error: "Subject and message are required." }, { status: 400 });
  }

  const db = getDb();
  const { data: customer } = await db.from("customers").select("email").eq("id", customerId).maybeSingle();
  if (!customer) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const { error } = await db.from("support_tickets").insert({
    customer_id: customerId,
    email: customer.email,
    subject,
    message,
  });

  if (error) {
    return NextResponse.json({ error: "Could not submit your ticket. Please try again." }, { status: 500 });
  }

  await sendAdminEmail(
    `Support ticket: ${subject}`,
    [`From: ${customer.email}`, "", message, "", "View and resolve it at /admin/tickets."].join("\n"),
  );

  return NextResponse.json({ ok: true });
}
