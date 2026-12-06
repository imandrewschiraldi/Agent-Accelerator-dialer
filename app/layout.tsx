import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Unlimited Lead Dialer — Agent Accelerator.OS",
  description: "$600/seat/month unlimited lead dialer for Veteran's Final Expense leads.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800;900&family=Barlow:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
