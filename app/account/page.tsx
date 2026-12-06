"use client";

import { useEffect, useState } from "react";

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
  const [loading, setLoading] = useState(true);
  const [loggedOut, setLoggedOut] = useState(false);
  const [data, setData] = useState<AccountData | null>(null);

  useEffect(() => {
    fetch("/api/account")
      .then(async (res) => {
        if (!res.ok) {
          setLoggedOut(true);
          setLoading(false);
          return;
        }
        setData(await res.json());
        setLoading(false);
      })
      .catch(() => {
        setLoggedOut(true);
        setLoading(false);
      });
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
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

          {loading && <p className="subhead">Loading…</p>}

          {!loading && loggedOut && (
            <div className="policy-box">
              <p className="policy-title">You&rsquo;re not logged in</p>
              <p className="policy-copy">
                <a href="/login">Log in</a> with your email and password, or{" "}
                <a href="/signup">create your account</a> if you&rsquo;ve paid but never set a password.
              </p>
            </div>
          )}

          {data && (
            <>
              <div className="account-banner">
                <span>
                  Need to cancel or update billing? <a href="/manage">Manage Subscription</a>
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
                  <a href="/manage" className="account-btn primary">
                    Manage / Cancel Subscription
                  </a>
                  <a href="/terms" className="account-btn">
                    Terms of Service
                  </a>
                  <button type="button" className="account-btn" onClick={handleLogout}>
                    Log Out
                  </button>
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
