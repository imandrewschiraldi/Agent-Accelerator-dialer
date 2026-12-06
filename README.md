# Unlimited Lead Dialer — landing page + Stripe checkout

A standalone Next.js app: one landing page (hero, feature cards, ROI
callout, licensed-state list) with an intake form that creates a real
Stripe Checkout subscription session for the $600/seat/month plan.

This is deliberately a separate project from AgentAccelerator-WhiteLabel —
it's Agent Accelerator's own sales page for this dialer offer, not a
feature that belongs in the white-labeled product every agency deploys.

## What you need to do before this works

1. **Create the product in Stripe.** Dashboard → Product catalog → add a
   product (e.g. "Unlimited Lead Dialer — Seat") with a **recurring**
   price of $600.00 / month. Copy its Price id (`price_...`).
2. **Get your API key.** Dashboard → Developers → API keys. Start with
   the test-mode secret key (`sk_test_...`) so you can run a full
   checkout without moving real money, then swap in the live key
   (`sk_live_...`) once you're ready to launch.
3. **Set environment variables** — copy `.env.example` to `.env.local`
   for local dev, and set the same three in your hosting provider's
   environment settings:
   - `STRIPE_SECRET_KEY`
   - `STRIPE_PRICE_ID`
   - `STRIPE_WEBHOOK_SECRET` (step 5 below)
4. **Run it locally**: `npm install && npm run dev`, then open
   `http://localhost:3000`. Fill out the form — it redirects to a real
   Stripe-hosted checkout page. Use Stripe's test card `4242 4242 4242
   4242`, any future expiry, any CVC.
5. **Add the webhook** (so the app finds out when someone actually pays,
   not just when they reach the checkout page): Dashboard → Developers →
   Webhooks → add endpoint → URL `https://<your-domain>/api/webhooks/stripe`
   → listen for `checkout.session.completed` → copy the signing secret
   into `STRIPE_WEBHOOK_SECRET`.
   `app/api/webhooks/stripe/route.ts` currently just logs the completed
   signup (name, phone, email, licensed states) — that's a placeholder.
   Before relying on this for real leads, wire that `TODO` up to
   somewhere durable: a database row, a CRM push, or at minimum an email/
   Slack ping to whoever should follow up.

## Deploying

Nothing here is tied to Vercel, but it's the path of least resistance
given the rest of your infrastructure already runs there:

```
npm i -g vercel   # if you don't have it
vercel             # first deploy, creates a new Vercel project
vercel --prod      # promote to production
```

Set the three environment variables above in that Vercel project's
Settings → Environment Variables before the checkout button will work —
`STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` are secrets, so set them
there rather than committing them anywhere.

## What's not built yet

- No database — completed signups only show up in Stripe's own
  dashboard (and your server logs) until you extend the webhook handler.
- No admin view of signups.
- No email confirmation beyond whatever Stripe itself sends receipts for.

All straightforward to add once you've confirmed the checkout flow
itself is what you want.
