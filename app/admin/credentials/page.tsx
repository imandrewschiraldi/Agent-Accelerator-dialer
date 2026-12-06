"use client";

import { useState, FormEvent } from "react";

type Customer = { email: string; first_name: string | null; last_name: string | null };

export default function AdminCredentialsPage() {
  const [lookupEmail, setLookupEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [loggedOut, setLoggedOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState(false);
  const [foundEmail, setFoundEmail] = useState("");
  const [customer, setCustomer] = useState<Customer | null>(null);

  const [dialerUrl, setDialerUrl] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleLookup(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setFound(false);
    setCustomer(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/credentials?email=${encodeURIComponent(lookupEmail.trim())}`);
      if (res.status === 401) {
        setLoggedOut(true);
        setLoading(false);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        setLoading(false);
        return;
      }
      setFound(true);
      setFoundEmail(data.email);
      setCustomer(data.customer);
      setDialerUrl(data.credentials?.dialer_url ?? "");
      setUsername(data.credentials?.username ?? "");
      setPassword(data.credentials?.password ?? "");
      setLoading(false);
    } catch {
      setError("Something went wrong.");
      setLoading(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!found) return;
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch("/api/admin/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: foundEmail, dialerUrl, username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save.");
        setSaving(false);
        return;
      }
      setSaved(true);
      setSaving(false);
    } catch {
      setError("Could not save.");
      setSaving(false);
    }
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
          <h1 className="form-title">Dialer Credentials</h1>
          <p className="policy-copy" style={{ marginBottom: 20 }}>
            Looks up by Stripe customer — works even if they haven&rsquo;t created a password yet, so you can set
            this up right after the signup email arrives.
          </p>

          {loggedOut && (
            <div className="policy-box">
              <p className="policy-title">You&rsquo;re not logged in</p>
              <p className="policy-copy">
                <a href="/admin/login">Log in</a> with the admin password to continue.
              </p>
            </div>
          )}

          {!loggedOut && (
            <>
              <form onSubmit={handleLookup} style={{ maxWidth: 440 }}>
                <label htmlFor="lookup-email">Customer email</label>
                <input
                  id="lookup-email"
                  type="email"
                  value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)}
                  placeholder="customer@example.com"
                  required
                  style={{ marginBottom: 16 }}
                />
                {error && <p className="error">{error}</p>}
                <button type="submit" className="cta-btn" disabled={loading} style={{ width: "100%" }}>
                  {loading ? "Looking up…" : "Look Up Customer"}
                </button>
              </form>

              {found && (
                <div className="sub-card" style={{ marginTop: 24, maxWidth: 440 }}>
                  <p className="sub-card-title">
                    {customer ? `${customer.first_name ?? ""} ${customer.last_name ?? ""}`.trim() || "—" : "—"}
                  </p>
                  <p className="sub-card-id">{foundEmail}</p>
                  {!customer && (
                    <p className="policy-copy" style={{ marginTop: 10 }}>
                      This email hasn&rsquo;t created a password yet — you can still set their dialer login now;
                      it&rsquo;ll be waiting for them once they sign up.
                    </p>
                  )}

                  <form onSubmit={handleSave} style={{ marginTop: 16 }}>
                    <label htmlFor="dialer-url">Dialer URL</label>
                    <input
                      id="dialer-url"
                      type="text"
                      value={dialerUrl}
                      onChange={(e) => setDialerUrl(e.target.value)}
                      placeholder="https://dialrush.com/"
                      style={{ marginBottom: 16 }}
                    />
                    <label htmlFor="dialer-username">Username</label>
                    <input
                      id="dialer-username"
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      style={{ marginBottom: 16 }}
                    />
                    <label htmlFor="dialer-password">Password</label>
                    <input
                      id="dialer-password"
                      type="text"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ marginBottom: 16 }}
                    />
                    {saved && <p className="policy-copy">Saved.</p>}
                    <button type="submit" className="cta-btn" disabled={saving} style={{ width: "100%" }}>
                      {saving ? "Saving…" : "Save Credentials"}
                    </button>
                  </form>
                </div>
              )}
            </>
          )}

          <a href="/admin" className="legal-back">
            ← Back to admin
          </a>
        </div>
      </div>
    </>
  );
}
