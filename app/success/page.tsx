"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function SuccessPage() {
  return (
    <Suspense fallback={null}>
      <SuccessContent />
    </Suspense>
  );
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    if (!sessionId) return;
    fetch(`/api/checkout-session?session_id=${encodeURIComponent(sessionId)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.email) setEmail(data.email);
      })
      .catch(() => {});
  }, [searchParams]);

  return (
    <>
      <div className="bg-grid" />
      <div className="page" style={{ textAlign: "center", paddingTop: 96 }}>
        <img src="/logo.png" alt="Agent Accelerator.OS" className="logo" style={{ marginBottom: 32 }} />
        <h1 className="headline" style={{ fontSize: 40 }}>
          You&rsquo;re In
        </h1>
        <p className="subhead" style={{ margin: "16px auto 0", maxWidth: 520 }}>
          Your subscription is active. Dialer seats have a 1&ndash;3 day processing time — your login
          credentials will show up in your account once they&rsquo;re ready.
        </p>
        <a
          href={email ? `/signup?email=${encodeURIComponent(email)}` : "/signup"}
          className="cta-btn"
          style={{ marginTop: 32, display: "inline-flex" }}
        >
          Create Your Password
        </a>
        <p className="policy-copy" style={{ marginTop: 16 }}>
          Set a password now so you can log in and manage your subscription anytime.
        </p>
      </div>
    </>
  );
}
