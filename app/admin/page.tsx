"use client";

import { useEffect, useState } from "react";

export default function AdminHomePage() {
  const [loading, setLoading] = useState(true);
  const [loggedOut, setLoggedOut] = useState(false);
  const [openTickets, setOpenTickets] = useState(0);
  const [unhandledSales, setUnhandledSales] = useState(0);

  useEffect(() => {
    Promise.all([fetch("/api/admin/tickets"), fetch("/api/admin/sales")])
      .then(async ([ticketsRes, salesRes]) => {
        if (ticketsRes.status === 401 || salesRes.status === 401) {
          setLoggedOut(true);
          setLoading(false);
          return;
        }
        const tickets = await ticketsRes.json();
        const sales = await salesRes.json();
        setOpenTickets((tickets.tickets ?? []).filter((t: { status: string }) => t.status === "open").length);
        setUnhandledSales((sales.sales ?? []).filter((s: { handled_at: string | null }) => !s.handled_at).length);
        setLoading(false);
      })
      .catch(() => {
        setLoggedOut(true);
        setLoading(false);
      });
  }, []);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }

  return (
    <>
      <div className="bg-grid" />
      <div className="page">
        <div className="header">
          <a href="/">
            <img src="/logo.png" alt="Agent Accelerator.OS" className="logo" />
          </a>
        </div>

        <div className="form-section" style={{ marginTop: 40 }}>
          <h1 className="form-title">Admin</h1>

          {loading && <p className="subhead">Loading…</p>}

          {!loading && loggedOut && (
            <div className="policy-box">
              <p className="policy-title">You&rsquo;re not logged in</p>
              <p className="policy-copy">
                <a href="/admin/login">Log in</a> with the admin password to continue.
              </p>
            </div>
          )}

          {!loading && !loggedOut && (
            <>
              <div className="grid" style={{ marginTop: 0 }}>
                <a className="card" href="/admin/tickets" style={{ textDecoration: "none" }}>
                  <div className="card-title" style={{ marginBottom: 8 }}>
                    Support Tickets
                  </div>
                  <div className="stat-num" style={{ fontSize: 36 }}>
                    {openTickets}
                  </div>
                  <div className="stat-label">Open</div>
                </a>
                <a className="card" href="/admin/sales" style={{ textDecoration: "none" }}>
                  <div className="card-title" style={{ marginBottom: 8 }}>
                    Submitted Sales
                  </div>
                  <div className="stat-num" style={{ fontSize: 36 }}>
                    {unhandledSales}
                  </div>
                  <div className="stat-label">Not yet pulled from pool</div>
                </a>
                <a className="card" href="/admin/credentials" style={{ textDecoration: "none" }}>
                  <div className="card-title">Dialer Credentials</div>
                  <p className="policy-copy" style={{ marginTop: 8 }}>
                    Look up a customer by email and set their dialer login.
                  </p>
                </a>
              </div>

              <button type="button" className="account-btn" style={{ marginTop: 24 }} onClick={handleLogout}>
                Log Out
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
