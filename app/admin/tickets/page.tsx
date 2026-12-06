"use client";

import { useEffect, useState } from "react";

type Ticket = {
  id: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
};

export default function AdminTicketsPage() {
  const [loading, setLoading] = useState(true);
  const [loggedOut, setLoggedOut] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);

  function load() {
    fetch("/api/admin/tickets")
      .then(async (res) => {
        if (res.status === 401) {
          setLoggedOut(true);
          setLoading(false);
          return;
        }
        const data = await res.json();
        setTickets(data.tickets ?? []);
        setLoading(false);
      })
      .catch(() => {
        setLoggedOut(true);
        setLoading(false);
      });
  }

  useEffect(load, []);

  async function toggleStatus(ticket: Ticket) {
    const nextStatus = ticket.status === "open" ? "resolved" : "open";
    await fetch("/api/admin/tickets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: ticket.id, status: nextStatus }),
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
          <h1 className="form-title">Support Tickets</h1>

          {loading && <p className="subhead">Loading…</p>}

          {!loading && loggedOut && (
            <div className="policy-box">
              <p className="policy-title">You&rsquo;re not logged in</p>
              <p className="policy-copy">
                <a href="/admin/login">Log in</a> with the admin password to continue.
              </p>
            </div>
          )}

          {!loading && !loggedOut && tickets.length === 0 && <p className="subhead">No support tickets yet.</p>}

          {!loading &&
            !loggedOut &&
            tickets.map((t) => (
              <div className="sub-card" key={t.id}>
                <div className="sub-card-head">
                  <div>
                    <p className="sub-card-title">{t.subject}</p>
                    <p className="sub-card-id">
                      {t.email} · {new Date(t.created_at).toLocaleString()}
                    </p>
                  </div>
                  <span className={`badge ${t.status === "open" ? "trialing" : "active"}`}>{t.status}</span>
                </div>
                <p className="policy-copy" style={{ marginTop: 14, whiteSpace: "pre-wrap" }}>
                  {t.message}
                </p>
                <div className="cancel-note">
                  <button type="button" className="account-btn" onClick={() => toggleStatus(t)}>
                    Mark as {t.status === "open" ? "Resolved" : "Open"}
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
