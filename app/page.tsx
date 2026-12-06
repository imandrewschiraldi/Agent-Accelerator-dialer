"use client";

import { useState } from "react";
import { LICENSED_STATES } from "@/lib/states";

function Icon({ path, size = 18 }: { path: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

const FEATURES = [
  {
    title: "Caller ID Reputation, Automated",
    icon: "M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 20V4",
    items: [
      "Every number tracked per carrier, individually",
      "Flagged numbers pulled, remediated, and replaced — automatically",
      "New numbers warm up on a schedule; auto-provisioned when inventory runs low",
      "Geo-matched to the lead's area code for higher answer rates",
    ],
  },
  {
    title: "Rules That Enforce Themselves",
    icon: "M12 2 4 5v6c0 5.2 3.4 8.7 8 11 4.6-2.3 8-5.8 8-11V5l-8-3Z",
    items: [
      "6 checks before every dial: DNC, litigator scrub, calling hours, daily attempts, hours between attempts, DID cap",
      "Predictive dialing — up to 8 lines per agent, skipping voicemail, busy signals, and no-answers to connect only live pickups",
      "Pacing adjusts in real time, throttling back as abandon rate approaches 3% — campaigns keep running under TCPA",
      "Federal & state DNC scrubs, toggleable per org",
    ],
  },
  {
    title: "Verified, Registered, Reviewed",
    icon: "M12 3 4.5 6v6c0 5 3.4 8.3 7.5 10.5C16.1 20.3 19.5 17 19.5 12V6L12 3Z",
    items: ["Verified caller identity on every outbound call", "FCC registered", "TOS reviewed by a TCPA litigation attorney"],
  },
  {
    title: "Built for Speed on the Call",
    icon: "M13 2 4 14h6l-1 8 9-12h-6l1-8Z",
    items: [
      "Lead card loads instantly — name, phone, company, policy type, full call history",
      "Scripts displayed right alongside the lead card",
      "Keyboard-driven disposition — press 1–9, hit Enter, next call is already connecting",
      "Session recovery — a dropped WiFi connection doesn't lose the call",
    ],
  },
];

export default function Home() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [states, setStates] = useState<Set<string>>(new Set());
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleState(code: string) {
    setStates((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!firstName.trim() || !lastName.trim() || !phone.trim() || !email.trim() || states.size === 0) {
      setError("Please fill in every field and select at least one licensed state.");
      return;
    }
    if (!agreedToPolicy) {
      setError("You must agree to the No-Refund Policy and Terms of Service to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          states: [...states],
          agreedToPolicy: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong — please try again.");
        setSubmitting(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Couldn't reach the checkout server — please try again.");
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="bg-grid" />
      <img src="/mark.png" alt="" aria-hidden="true" className="bg-mark" />
      <div className="page">
        <header className="header">
          <img src="/logo.png" alt="Agent Accelerator.OS" className="logo" />
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span className="pill">Veteran&rsquo;s Final Expense Leads</span>
            <a href="/login" className="account-btn">
              Log In
            </a>
          </div>
        </header>

        <div className="hero">
          <div className="hero-copy">
            <div className="price-row">
              <span className="price">$600</span>
              <span className="price-unit">/ seat / month</span>
            </div>
            <h1 className="headline">Unlimited Lead Dialer</h1>
            <p className="subhead">
              Flat rate, minutes included. <strong>Carrier fees, DID management, number warming, remediation, and compliance</strong> —
              all bundled in.
            </p>
          </div>
          <img src="/mark.png" alt="Agent Accelerator.OS" className="hero-mark" />
        </div>

        <div className="grid">
          {FEATURES.map((f) => (
            <div className="card" key={f.title}>
              <div className="card-head">
                <span className="card-icon">
                  <Icon path={f.icon} />
                </span>
                <span className="card-title">{f.title}</span>
              </div>
              <ul className="card-list">
                {f.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="roi">
          <div className="roi-inner">
            <div className="roi-top">
              <div className="roi-number">
                <div className="num">30X</div>
                <div className="label">ROI Potential</div>
              </div>
              <div className="roi-divider" />
              <p className="roi-copy">
                No per-minute meter means no rationed calls — an agent dials until they reach a live prospect, not until the budget
                runs out. <strong>More conversations means more appointments and more policies issued</strong>, while cost per call
                falls as volume climbs. One issued policy can be worth many times the dialer&rsquo;s seat cost — turning a $600/seat
                line item into a <strong>30x return</strong>.
              </p>
            </div>
            <div className="state-list">{LICENSED_STATES.join(" · ")}</div>
            <p className="roi-copy" style={{ margin: 0, fontSize: 14, color: "#808080" }}>
              Lead data is refreshed and updated weekly to keep contact and compliance info current.
            </p>
          </div>
        </div>

        <form className="form-section" onSubmit={handleSubmit}>
          <h2 className="form-title">Get Started</h2>

          <div className="field-row">
            <div>
              <label htmlFor="firstName">First name</label>
              <input id="firstName" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="lastName">Last name</label>
              <input id="lastName" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </div>
          </div>

          <div className="field-row">
            <div>
              <label htmlFor="phone">Phone number</label>
              <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <div>
              <label htmlFor="email">Email</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
          </div>

          <div className="states-field">
            <label>States you&rsquo;re licensed in</label>
            <div className="states-grid">
              {LICENSED_STATES.map((code) => (
                <label className="state-chip" key={code}>
                  <input type="checkbox" checked={states.has(code)} onChange={() => toggleState(code)} />
                  <span>{code}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="policy-box">
            <p className="policy-title">No-Refund Policy</p>
            <p className="policy-copy">
              All subscription charges are final. We do not issue refunds for any billing period, including partial
              months, regardless of usage. You may cancel at any time to stop future billing — cancellation takes
              effect at the end of your current billing period and does not refund time already paid for.
            </p>
            <label className="policy-check">
              <input type="checkbox" checked={agreedToPolicy} onChange={(e) => setAgreedToPolicy(e.target.checked)} required />
              <span>
                I have read and agree to the No-Refund Policy and{" "}
                <a href="/terms" target="_blank" rel="noreferrer">
                  Terms of Service
                </a>
                .
              </span>
            </label>
          </div>

          {error && <p className="error">{error}</p>}

          <button type="submit" className="cta-btn" disabled={submitting || !agreedToPolicy} style={{ marginTop: 24, width: "100%" }}>
            {submitting ? "Redirecting to checkout…" : "Get Started — $600/mo"}
          </button>
        </form>

        <footer className="site-footer">
          <a href="/terms">Terms of Service</a>
          <a href="/privacy">Privacy Policy</a>
          <a href="/account">Your Account</a>
        </footer>
      </div>
    </>
  );
}
