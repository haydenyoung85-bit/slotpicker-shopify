# SlotPicker: Pickup & Delivery

Local pickup and delivery scheduling for Shopify bakeries, florists, restaurants, and meal-prep shops.

## What is included

- Embedded Shopify Admin app at `/` (when opened from Shopify Admin) and `/app`, with Demo Mode (`/demo`)
- Public storefront APIs for widget config and live time slots, with CORS for the shop storefront
- Online Store 2.0 Theme App Extension in `extensions/slotpicker-widget`, including a cart app embed
- Marketing, privacy, terms, support, and SEO pages (`/zapiet-alternative`, `/bird-alternative`, `/shopify-bakery-pickup`, `/shopify-florist-delivery`, `/shopify-meal-prep-delivery`)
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

## Scripts

```bash
npm test
npm run build
```

## Deploy

This app is designed to deploy to Vercel. Set the environment variables above, then point `shopify.app.toml` `application_url` and redirect URLs at the Vercel domain.

## Support

support@deployvet.com
