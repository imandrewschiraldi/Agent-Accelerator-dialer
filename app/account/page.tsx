"use client";

import { useState, FormEvent } from "react";

type Subscription = {
  id: string;
  status: string;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: string | null;
  started: string;
  amount: string;
  interval: string | null;
  states: string[];
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
};

type AccountData = {
  email: string;
  memberSince: string;
  firstName: string | null;
  lastName: string | null;
  subscriptions: Subscription[];
};

function initials(firstName: string | null, lastName: string | null, email: string): string {
  if (firstName || lastName) return `${(firstName ?? "")[0] ?? ""}${(lastName ?? "")[0] ?? ""}`.toUpperCase();
  return email[0]?.toUpperCase() ?? "?";
}

export default function AccountPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AccountData | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }
      setData(json);
      setSubmitting(false);
    } catch {
      setError("Something went wrong. Please try again.");
      setSubmitting(false);
    }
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
          <h1 className="form-title">Your Account</h1>

          {!data && (
            <>
              <div className="policy-box">
                <p className="policy-title">Look up your account</p>
                <p className="policy-copy">Enter the email you used at checkout to see your subscription and order details.</p>
              </div>
              <form onSubmit={handleSubmit} style={{ marginTop: 24 }}>
                <label htmlFor="account-email">Your email</label>
                <input
                  id="account-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  style={{ marginBottom: 16 }}
                />
                {error && <p className="error">{error}</p>}
                <button type="submit" className="cta-btn" disabled={submitting} style={{ width: "100%" }}>
                  {submitting ? "Looking up your account…" : "View My Account"}
                </button>
              </form>
            </>
          )}

          {data && (
            <>
              <div className="account-banner">
                <span>
                  Need to cancel or update billing?{" "}
                  <a href={`/manage?email=${encodeURIComponent(data.email)}`}>Manage Subscription</a>
                </span>
              </div>

              <div className="account-card">
                <div className="account-head">
                  <div className="account-who">
                    <div className="avatar">{initials(data.firstName, data.lastName, data.email)}</div>
                    <div>
                      <p className="account-name">
                        Welcome{data.firstName ? `, ${data.firstName} ${data.lastName ?? ""}` : ""}
                      </p>
                      <p className="account-email">{data.email}</p>
                      <p className="account-since">Member since {data.memberSince}</p>
                    </div>
                  </div>
                  <div className="account-stats">
                    <div className="stat">
                      <div className="stat-num">{data.subscriptions.length}</div>
                      <div className="stat-label">Subscriptions</div>
                    </div>
                  </div>
                </div>

                <div className="account-actions">
                  <a href={`/manage?email=${encodeURIComponent(data.email)}`} className="account-btn primary">
                    Manage / Cancel Subscription
                  </a>
                  <a href="/terms" className="account-btn">
                    Terms of Service
                  </a>
                </div>
              </div>

              <h2 className="sub-section-title">Your Subscriptions</h2>

              {data.subscriptions.length === 0 && (
                <p className="subhead">We didn&rsquo;t find any subscriptions on this account.</p>
              )}

              {data.subscriptions.map((sub) => (
                <div className="sub-card" key={sub.id}>
                  <div className="sub-card-head">
                    <div>
                      <p className="sub-card-title">Unlimited Lead Dialer — Seat</p>
                      <p className="sub-card-id">{sub.id}</p>
                    </div>
                    <span className={`badge ${sub.status}`}>{sub.status}</span>
                  </div>

                  <div className="sub-grid">
                    <div>
                      <div className="sub-field-label">Started</div>
                      <div className="sub-field-value">{sub.started}</div>
                    </div>
                    <div>
                      <div className="sub-field-label">Current Period Ends</div>
                      <div className="sub-field-value">{sub.currentPeriodEnd ?? "—"}</div>
                    </div>
                    <div>
                      <div className="sub-field-label">Amount</div>
                      <div className="sub-field-value">
                        {sub.amount}
                        {sub.interval ? ` / ${sub.interval}` : ""}
                      </div>
                    </div>
                    <div>
                      <div className="sub-field-label">States</div>
                      <div className="sub-field-value">{sub.states.length > 0 ? sub.states.join(", ") : "—"}</div>
                    </div>
                  </div>

                  <div className="cancel-note">
                    {sub.cancelAtPeriodEnd
                      ? "This subscription will cancel at the end of the current billing period."
                      : "This subscription renews automatically."}
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="account-btn"
                style={{ marginTop: 8 }}
                onClick={() => {
                  setData(null);
                  setEmail("");
                }}
              >
                Look up a different email
              </button>
            </>
          )}
        </div>

        <footer className="site-footer">
          <a href="/">Home</a>
          <a href="/terms">Terms of Service</a>
          <a href="/privacy">Privacy Policy</a>
        </footer>
      </div>
    </>
  );
}
