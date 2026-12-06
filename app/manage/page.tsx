"use client";

import { Suspense, useEffect, useState, FormEvent } from "react";
import { useSearchParams } from "next/navigation";

export default function ManagePage() {
  return (
    <Suspense fallback={null}>
      <ManageForm />
    </Suspense>
  );
}

function ManageForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const prefill = searchParams.get("email");
    if (prefill) setEmail(prefill);
  }, [searchParams]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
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
              Enter the email you used at checkout to open your secure Stripe Billing Portal. From there you
              can update your card, view invoices, or cancel — cancellation stops future billing and takes
              effect at the end of your current billing period, per our{" "}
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

          <form onSubmit={handleSubmit} style={{ marginTop: 24 }}>
            <label htmlFor="manage-email">Your email</label>
            <input
              id="manage-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              style={{ marginBottom: 16 }}
            />
            {error && <p className="error">{error}</p>}
            <button type="submit" className="cta-btn" disabled={submitting} style={{ width: "100%" }}>
              {submitting ? "Finding your subscription…" : "Open Billing Portal"}
            </button>
          </form>

          <a href="/account" className="legal-back">
            ← Back to account
          </a>
        </div>
      </div>
    </>
  );
}
