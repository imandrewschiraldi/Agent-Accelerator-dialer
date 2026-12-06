export default function SuccessPage() {
  return (
    <>
      <div className="bg-grid" />
      <div className="page" style={{ textAlign: "center", paddingTop: 96 }}>
        <img src="/logo.png" alt="Agent Accelerator.OS" className="logo" style={{ marginBottom: 32 }} />
        <h1 className="headline" style={{ fontSize: 40 }}>
          You&rsquo;re In
        </h1>
        <p className="subhead" style={{ margin: "16px auto 0", maxWidth: 520 }}>
          Your subscription is active. We&rsquo;ll be in touch shortly with next steps to get your seat set up and your first numbers
          provisioned.
        </p>
      </div>
    </>
  );
}
