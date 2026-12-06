"use client";

import { useState } from "react";

export default function ManagePage() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loggedOut, setLoggedOut] = useState(false);

  async function handleOpenPortal() {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/portal", { method: "POST" });
      const data = await res.json();
      if (res.status === 401) {
        setLoggedOut(true);
        setSubmitting(false);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }
      window.location.href = data.url;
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
          <h1 className="form-title">Manage Subscription</h1>

          <div className="policy-box">
            <p className="policy-title">Need to cancel or update billing?</p>
            <p className="policy-copy">
              Open your secure Stripe Billing Portal to update your card, view invoices, or cancel —
              cancellation stops future billing and takes effect at the end of your current billing period,
              per our{" "}
              <a href="/terms" target="_blank" rel="noreferrer">
                No-Refund Policy
              </a>
              .
            </p>
            <p className="policy-copy" style={{ marginTop: 10 }}>
              Have a billing or quality issue instead? Contact us at the email you used at checkout before
              disputing a charge — we&rsquo;d rather make it right directly, and initiating a chargeback
              without reaching out first is a breach of our{" "}
              <a href="/terms" target="_blank" rel="noreferrer">
                Terms of Service
              </a>
              .
            </p>
          </div>

          {loggedOut ? (
            <div className="policy-box" style={{ marginTop: 16 }}>
              <p className="policy-title">You&rsquo;re not logged in</p>
              <p className="policy-copy">
                <a href="/login">Log in</a> to manage your subscription.
              </p>
            </div>
          ) : (
            <>
              {error && <p className="error">{error}</p>}
              <button
                type="button"
                className="cta-btn"
                disabled={submitting}
                style={{ marginTop: 24, width: "100%" }}
                onClick={handleOpenPortal}
              >
                {submitting ? "Opening billing portal…" : "Open Billing Portal"}
              </button>
            </>
          )}

          <a href="/account" className="legal-back">
            ← Back to account
          </a>
        </div>
      </div>
    </>
  );
}
