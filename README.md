# SlotPicker: Pickup & Delivery

Local pickup and delivery scheduling for Shopify bakeries, florists, restaurants, and meal-prep shops.

## What is included

- Embedded Shopify Admin app at `/` (when opened from Shopify Admin) and `/app`, with Demo Mode (`/demo`)
- Public storefront APIs for widget config and live time slots, with CORS for the shop storefront
- Online Store 2.0 Theme App Extension in `extensions/slotpicker-widget`, including a cart app embed
- Marketing, privacy, terms, support, and SEO pages (`/zapiet-alternative`, `/bird-alternative`, `/shopify-bakery-pickup`, `/shopify-florist-delivery`, `/shopify-meal-prep-delivery`, `/shopify-local-pickup-date-picker`, `/shopify-delivery-time-slot`, `/shopify-pickup-scheduling`)
- Early-access waitlist on the homepage and SEO pages, stored in Upstash Redis
- Vercel Web Analytics plus privacy-friendly page-view counts and a token-protected stats endpoint
- Shopify Managed Pricing plan detection
- Upstash Redis storage with an in-memory demo fallback

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and [http://localhost:3000/demo](http://localhost:3000/demo).

Without `SHOPIFY_API_KEY`, the app runs in Demo Mode with Sweet Crust Bakery sample data.

## Environment variables

Copy `.env.example` to `.env.local` and fill in values for a live store:

- `SHOPIFY_API_KEY`
- `SHOPIFY_API_SECRET`
- `SHOPIFY_APP_URL`
- `SHOPIFY_SCOPES`
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`
- `WAITLIST_STATS_TOKEN` (optional if `SHOPIFY_API_SECRET` is already set; used to read `/api/waitlist/stats`)
- `RESEND_API_KEY` (optional; waitlist confirmation mail is skipped when this is unset)
- `WAITLIST_FROM_EMAIL` (optional)
- `WAITLIST_NOTIFY_EMAIL` (optional)

## Waitlist and viewer stats

Vercel Web Analytics is already enabled for this project. After deploy, open the Vercel Analytics tab for live visitors.

Durable waitlist and page-view totals live in the same Upstash Redis database as the app, under `slotpicker:waitlist:*` and `slotpicker:pv:*` keys. Read them with:

```bash
curl -H "Authorization: Bearer $WAITLIST_STATS_TOKEN" \
  https://slotpicker-shopify.vercel.app/api/waitlist/stats
```

If `WAITLIST_STATS_TOKEN` is unset, the endpoint accepts `SHOPIFY_API_SECRET` instead. You can also open `/internal/stats` and paste the token. The response includes total waitlist count, signups by business type, source page, and UTM source, plus today and 7-day page-view totals by path. Raw emails are not returned.

## Scripts

```bash
npm test
npm run build
```

## Deploy

This app is designed to deploy to Vercel. Set the environment variables above, then point `shopify.app.toml` `application_url` and redirect URLs at the Vercel domain.

## Support

support@deployvet.com
