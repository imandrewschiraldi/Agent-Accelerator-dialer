"use client";

import { Suspense, useEffect, useState, FormEvent } from "react";
import { useSearchParams } from "next/navigation";

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupForm />
    </Suspense>
  );
}

function SignupForm() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const prefill = searchParams.get("email");
    if (prefill) setEmail(prefill);
  }, [searchParams]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }
      window.location.href = "/account";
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

        <div className="form-section" style={{ marginTop: 40, maxWidth: 440 }}>
          <h1 className="form-title">Create Your Account</h1>
          <p className="policy-copy" style={{ marginBottom: 20 }}>
            Use the email you checked out with to set a password and access your account.
          </p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="signup-email">Email</label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              style={{ marginBottom: 16 }}
            />
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
              style={{ marginBottom: 16 }}
            />
            <label htmlFor="signup-confirm">Confirm password</label>
            <input
              id="signup-confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{ marginBottom: 16 }}
            />
            {error && <p className="error">{error}</p>}
            <button type="submit" className="cta-btn" disabled={submitting} style={{ width: "100%" }}>
              {submitting ? "Creating your account…" : "Create Account"}
            </button>
          </form>

          <p className="policy-copy" style={{ marginTop: 18 }}>
            Already have a password? <a href="/login">Log in</a>.
          </p>
        </div>
      </div>
    </>
  );
}
