# Impala Insights

A property analytics dashboard for Impala Real Estate (Abu Dhabi and Dubai). Paste an Impala listing link or pick a sample listing, and get a report on price, rent, returns and risks.

Every report carries the label **Indicative analysis · sample market data**.

## Run it

You need Node 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000 and sign in with `demo@impala.app` / `demo123`.

| Command | What it does |
|---|---|
| `npm run build` then `npm start` | Production build |
| `npm test` | Checks the data, formulas, link rules and that English and Arabic texts match |
| `npm run lint` | Code checks |
| `npm run data` | Rebuilds the sample data from `scripts/generate-sample-data.mjs` |

## Turn on Claude

Without a key the app works and shows demo replies, marked "Demo text". To use Claude:

1. Copy `.env.example` to `.env.local`.
2. Set `ANTHROPIC_API_KEY`. Create one in the [Claude Console](https://platform.claude.com/).
3. Restart the app.

The key is read only on the server, in `lib/claude.ts`, which cannot be imported into browser code. `.env.local` is ignored by git.

- The default model is set in `lib/claude.ts`. Change it with `ANTHROPIC_MODEL`. The default needs an account with 30-day data retention.
- If a safety check declines a harmless question, another Claude model answers instead (the `fallbacks` setting).
- If the Claude API fails, the visitor gets a demo reply and the server log names the error type.
- Claude explains the figures. It never calculates them.

## What is real and what is sample

| Data | Source |
|---|---|
| Price, size, beds, title and photos of a pasted link | Read live from the listing page on impalarealestate.com |
| 24 sample listings | Made up, in `data/listings.json` |
| Area averages, rents, occupancy, growth, driving times | Sample values, in `data/areas.json` |
| Sample listing photos | Unsplash stock photos in `public/photos`. They do not show the homes described |

Links work for sale listings at `impalarealestate.com/listing/<number>`. Rentals, off-plan project pages and other websites get a short explanation instead. A home in an area without sample data opens with its price per sq ft, but without a score or estimates.

## How the numbers are made

All formulas are in `lib/metrics.ts`, with the assumptions at the top of the file.

- **Price per sq ft:** price ÷ size, compared with the area average for apartments or villas.
- **Long-term yield:** yearly rent ÷ price. Net yield takes off 8% for upkeep and empty weeks, plus the service charge.
- **Short-term income:** nightly rate × occupancy × 365. The net figure takes off 35% for running costs, plus the service charge.
- **5-year return:** price growth + net rent − fees, divided by price plus buying costs. Fees are 2% agency, 4% transfer in Dubai or 2% in Abu Dhabi, and 2% on sale. Mortgages are not included.
- **Score out of 10:** price vs area 30%, rental yield 25%, short-term income 15%, growth 15%, area demand 15%.

## Connect a real feed

Screens never read the JSON files directly. They go through `lib/data-source.ts`, which has three functions: `getAreas`, `getSampleListings` and `getListing`. Point those at your database or listing feed and keep returning the shapes in `lib/types.ts`. Nothing else needs to change.

## Where things are

```
app/(app)/        Home, report, reports, compare, favourites, trends, settings, help
app/login/        Demo sign-in
app/api/          analyze (Claude), resolve-link (live listings), login, logout
components/       Screens and shared parts
data/             Sample listings and areas
lib/              Formulas, data access, Claude call, saved state
messages/         English and Arabic texts
proxy.ts          Sends signed-out visitors to the login page
```

## Deploy on Vercel

1. Import the repository in Vercel. No build settings are needed.
2. Add `ANTHROPIC_API_KEY` under Settings → Environment Variables if you want Claude replies.
3. Deploy.

## Before real customers use it

- **Sign-in is a demo.** Everyone shares one account and the session is a plain cookie. Use a real login provider.
- **The request limit is basic.** `lib/rate-limit.ts` counts per server instance. Use a shared store, and set a spending limit in the Claude Console.
- **Saved items stay in the browser.** Reports, favourites and comparisons use local storage and don't follow a person to another device.
- **Replace the sample market data,** then update the label and disclaimer texts in `messages/`.
- **Live links depend on the website.** If impalarealestate.com changes its page structure, update `lib/live-listing.ts`.
- **Contact and example settings** (WhatsApp number, example listing, USD rate) are in `lib/config.ts`.
