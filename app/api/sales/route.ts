import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCustomerIdFromRequest } from "@/lib/auth";
import { sendAdminEmail } from "@/lib/email";

function toNumberOrNull(value: unknown): number | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export async function POST(req: NextRequest) {
  const customerId = getCustomerIdFromRequest(req);
  if (!customerId) {
    return NextResponse.json({ error: "Not logged in." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const clientName = typeof body?.clientName === "string" ? body.clientName.trim().slice(0, 200) : "";
  const clientPhone = typeof body?.clientPhone === "string" ? body.clientPhone.trim().slice(0, 30) : "";
  const leadType = typeof body?.leadType === "string" ? body.leadType.trim().slice(0, 100) : null;
  const buyerName = typeof body?.buyerName === "string" ? body.buyerName.trim().slice(0, 200) : null;
  const annualPremium = toNumberOrNull(body?.annualPremium);
  const monthlyPremium = toNumberOrNull(body?.monthlyPremium);

  if (!clientName || !clientPhone) {
    return NextResponse.json({ error: "Client name and phone are required." }, { status: 400 });
  }

  const db = getDb();
  const { error } = await db.from("sales").insert({
    customer_id: customerId,
    buyer_name: buyerName,
    client_name: clientName,
    client_phone: clientPhone,
    lead_type: leadType,
    annual_premium: annualPremium,
    monthly_premium: monthlyPremium,
  });

  if (error) {
    return NextResponse.json({ error: "Could not submit the sale. Please try again." }, { status: 500 });
  }

  await sendAdminEmail(
    `Sale submitted — pull from pool: ${clientName}`,
    [
      "An agent just closed a lead. Pull this phone number from the ClosrTech dialer pool, then mark it handled in /admin/sales.",
      "",
      `Client: ${clientName}`,
      `Phone: ${clientPhone}`,
      `Lead type: ${leadType ?? "—"}`,
      `Buyer: ${buyerName ?? "—"}`,
      `Annual premium: ${annualPremium ?? "—"}`,
      `Monthly premium: ${monthlyPremium ?? "—"}`,
    ].join("\n"),
  );

  return NextResponse.json({ ok: true });
}
