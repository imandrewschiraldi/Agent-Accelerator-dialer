export default function CanceledPage() {
  return (
    <>
      <div className="bg-grid" />
      <div className="page" style={{ textAlign: "center", paddingTop: 96 }}>
        <img src="/logo.png" alt="Agent Accelerator.OS" className="logo" style={{ marginBottom: 32 }} />
        <h1 className="headline" style={{ fontSize: 40 }}>
          Checkout Canceled
        </h1>
        <p className="subhead" style={{ margin: "16px auto 0", maxWidth: 520 }}>
          No charge was made. Whenever you&rsquo;re ready, you can come back and sign up again.
        </p>
        <a href="/" className="cta-btn" style={{ marginTop: 32, display: "inline-flex" }}>
          Back to the page
        </a>
      </div>
    </>
  );
}
