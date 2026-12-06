"use client";

import { useEffect, useState } from "react";

type Sale = {
  id: string;
  buyer_name: string | null;
  client_name: string;
  client_phone: string;
  lead_type: string | null;
  annual_premium: number | null;
  monthly_premium: number | null;
  handled_at: string | null;
  created_at: string;
};

export default function AdminSalesPage() {
  const [loading, setLoading] = useState(true);
  const [loggedOut, setLoggedOut] = useState(false);
  const [sales, setSales] = useState<Sale[]>([]);

  function load() {
    fetch("/api/admin/sales")
      .then(async (res) => {
        if (res.status === 401) {
          setLoggedOut(true);
          setLoading(false);
          return;
        }
        const data = await res.json();
        setSales(data.sales ?? []);
        setLoading(false);
      })
      .catch(() => {
        setLoggedOut(true);
        setLoading(false);
      });
  }

  useEffect(load, []);

  async function toggleHandled(sale: Sale) {
    await fetch("/api/admin/sales", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: sale.id, handled: !sale.handled_at }),
    });
    load();
  }

  return (
    <>
      <div className="bg-grid" />
      <div className="page">
        <div className="header">
          <a href="/admin">
            <img src="/logo.png" alt="Agent Accelerator.OS" className="logo" />
          </a>
        </div>

        <div className="form-section" style={{ marginTop: 40 }}>
          <h1 className="form-title">Submitted Sales</h1>
          <p className="policy-copy" style={{ marginBottom: 20 }}>
            Each row is a lead an agent has closed. Pull that phone number out of the ClosrTech dialer pool, then
            mark it handled here.
          </p>

          {loading && <p className="subhead">Loading…</p>}

          {!loading && loggedOut && (
            <div className="policy-box">
              <p className="policy-title">You&rsquo;re not logged in</p>
              <p className="policy-copy">
                <a href="/admin/login">Log in</a> with the admin password to continue.
              </p>
            </div>
          )}

          {!loading && !loggedOut && sales.length === 0 && <p className="subhead">No sales submitted yet.</p>}

          {!loading &&
            !loggedOut &&
            sales.map((s) => (
              <div className="sub-card" key={s.id}>
                <div className="sub-card-head">
                  <div>
                    <p className="sub-card-title">{s.client_name}</p>
                    <p className="sub-card-id">
                      {s.client_phone} · submitted by {s.buyer_name ?? "—"} ·{" "}
                      {new Date(s.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span className={`badge ${s.handled_at ? "active" : "trialing"}`}>
                    {s.handled_at ? "Pulled from pool" : "Needs removal"}
                  </span>
                </div>

                <div className="sub-grid">
                  <div>
                    <div className="sub-field-label">Lead Type</div>
                    <div className="sub-field-value">{s.lead_type ?? "—"}</div>
                  </div>
                  <div>
                    <div className="sub-field-label">Annual Premium</div>
                    <div className="sub-field-value">{s.annual_premium ?? "—"}</div>
                  </div>
                  <div>
                    <div className="sub-field-label">Monthly Premium</div>
                    <div className="sub-field-value">{s.monthly_premium ?? "—"}</div>
                  </div>
                </div>

                <div className="cancel-note">
                  <button type="button" className="account-btn" onClick={() => toggleHandled(s)}>
                    Mark {s.handled_at ? "not pulled" : "pulled from pool"}
                  </button>
                </div>
              </div>
            ))}

          <a href="/admin" className="legal-back">
            ← Back to admin
          </a>
        </div>
      </div>
    </>
  );
}
