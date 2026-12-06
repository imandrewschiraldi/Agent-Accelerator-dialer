import Stripe from "stripe";

let cached: Stripe | null = null;

// Lazy, not eager: this file is imported while Next traces the API routes
// at build time, before real env vars exist in a fresh deployment — an
// eager `new Stripe(...)` at module scope would throw during that trace
// and fail the build itself, rather than failing a request at runtime
// once someone actually hits the checkout route without keys configured.
export function getStripe(): Stripe {
  if (cached) return cached;
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      "STRIPE_SECRET_KEY is not set. Add it in your hosting provider's environment variables (see .env.example) before taking checkouts.",
    );
  }
  cached = new Stripe(secretKey);
  return cached;
}
