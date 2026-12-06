"use client";

import { useEffect, useState, FormEvent } from "react";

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

type Credentials = { ready: boolean; dialerUrl?: string; username?: string; password?: string };

const LEAD_TYPES = ["Veteran's Final Expense", "Final Expense", "Mortgage Protection", "Other"];

function initials(firstName: string | null, lastName: string | null, email: string): string {
  if (firstName || lastName) return `${(firstName ?? "")[0] ?? ""}${(lastName ?? "")[0] ?? ""}`.toUpperCase();
  return email[0]?.toUpperCase() ?? "?";
}

export default function AccountPage() {
  const [loading, setLoading] = useState(true);
  const [loggedOut, setLoggedOut] = useState(false);
  const [data, setData] = useState<AccountData | null>(null);

  const [creds, setCreds] = useState<Credentials | null>(null);
  const [showCreds, setShowCreds] = useState(false);

  const [showSaleModal, setShowSaleModal] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);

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

    fetch("/api/credentials")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => setCreds(json))
      .catch(() => {});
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
                  {creds?.ready && (
                    <button type="button" className="account-btn" onClick={() => setShowCreds((v) => !v)}>
                      {showCreds ? "Hide Dialer Login" : "Dialer Login"}
                    </button>
                  )}
                  <button type="button" className="account-btn" onClick={() => setShowSaleModal(true)}>
                    Submit Sale
                  </button>
                  <button type="button" className="account-btn" onClick={() => setShowTicketModal(true)}>
                    Open a Support Ticket
                  </button>
                  <button type="button" className="account-btn" onClick={handleLogout}>
                    Log Out
                  </button>
                </div>

                {creds && !creds.ready && (
                  <div className="creds-box">
                    Dialer seats have a 1&ndash;3 day processing time. If you don&rsquo;t see your login
                    credentials here just yet, they&rsquo;ll be updated momentarily — open a support ticket if
                    it&rsquo;s been longer than that.
                  </div>
                )}

                {showCreds && creds?.ready && (
                  <div className="creds-box">
                    <div>
                      Dialer URL: <code>{creds.dialerUrl || "—"}</code>
                    </div>
                    <div>
                      Username: <code>{creds.username || "—"}</code>
                    </div>
                    <div>
                      Password: <code>{creds.password || "—"}</code>
                    </div>
                  </div>
                )}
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

      {showSaleModal && data && (
        <SubmitSaleModal
          defaultBuyerName={`${data.firstName ?? ""} ${data.lastName ?? ""}`.trim()}
          onClose={() => setShowSaleModal(false)}
        />
      )}
      {showTicketModal && <SupportTicketModal onClose={() => setShowTicketModal(false)} />}
    </>
  );
}

function SubmitSaleModal({ defaultBuyerName, onClose }: { defaultBuyerName: string; onClose: () => void }) {
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [leadType, setLeadType] = useState(LEAD_TYPES[0]);
  const [buyerName, setBuyerName] = useState(defaultBuyerName);
  const [annualPremium, setAnnualPremium] = useState("");
  const [monthlyPremium, setMonthlyPremium] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientName, clientPhone, leadType, buyerName, annualPremium, monthlyPremium }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        setSubmitting(false);
        return;
      }
      setDone(true);
      setSubmitting(false);
    } catch {
      setError("Something went wrong.");
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2 className="sub-card-title" style={{ margin: 0 }}>
            Submit Sale
          </h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <p className="policy-copy" style={{ marginBottom: 18 }}>
          Mark a lead as SOLD so it&rsquo;s pulled from the shared pool and nobody else keeps calling it.
        </p>

        {done ? (
          <>
            <p className="policy-copy">Thanks — this lead has been flagged for removal from the pool.</p>
            <button type="button" className="account-btn" style={{ marginTop: 12 }} onClick={onClose}>
              Close
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="sale-client-name">Client full name</label>
            <input
              id="sale-client-name"
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              required
              style={{ marginBottom: 14 }}
            />
            <label htmlFor="sale-client-phone">Client phone</label>
            <input
              id="sale-client-phone"
              type="tel"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              required
              style={{ marginBottom: 14 }}
            />
            <label htmlFor="sale-lead-type">Lead type</label>
            <select id="sale-lead-type" value={leadType} onChange={(e) => setLeadType(e.target.value)} style={{ marginBottom: 14 }}>
              {LEAD_TYPES.map((lt) => (
                <option key={lt} value={lt}>
                  {lt}
                </option>
              ))}
            </select>
            <label htmlFor="sale-buyer">Buyer</label>
            <input
              id="sale-buyer"
              type="text"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              style={{ marginBottom: 14 }}
            />
            <div className="field-row">
              <div>
                <label htmlFor="sale-annual">Annual premium</label>
                <input
                  id="sale-annual"
                  type="text"
                  inputMode="decimal"
                  value={annualPremium}
                  onChange={(e) => setAnnualPremium(e.target.value)}
                  placeholder="e.g. 1200"
                />
              </div>
              <div>
                <label htmlFor="sale-monthly">Monthly premium</label>
                <input
                  id="sale-monthly"
                  type="text"
                  inputMode="decimal"
                  value={monthlyPremium}
                  onChange={(e) => setMonthlyPremium(e.target.value)}
                  placeholder="e.g. 100"
                />
              </div>
            </div>
            {error && <p className="error">{error}</p>}
            <button type="submit" className="cta-btn" disabled={submitting} style={{ marginTop: 18, width: "100%" }}>
              {submitting ? "Submitting…" : "Submit"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function SupportTicketModal({ onClose }: { onClose: () => void }) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        setSubmitting(false);
        return;
      }
      setDone(true);
      setSubmitting(false);
    } catch {
      setError("Something went wrong.");
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2 className="sub-card-title" style={{ margin: 0 }}>
            Open a Support Ticket
          </h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        {done ? (
          <>
            <p className="policy-copy">
              Got it — we&rsquo;d rather make a billing or quality issue right than have you dispute a charge.
              We&rsquo;ll follow up at the email on your account.
            </p>
            <button type="button" className="account-btn" style={{ marginTop: 12 }} onClick={onClose}>
              Close
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="ticket-subject">Subject</label>
            <input
              id="ticket-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              style={{ marginBottom: 14 }}
            />
            <label htmlFor="ticket-message">Message</label>
            <textarea
              id="ticket-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={5}
              style={{ marginBottom: 14 }}
            />
            {error && <p className="error">{error}</p>}
            <button type="submit" className="cta-btn" disabled={submitting} style={{ width: "100%" }}>
              {submitting ? "Submitting…" : "Submit Ticket"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
