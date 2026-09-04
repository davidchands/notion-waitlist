# WaitlistForm

Turn any Notion database into a shareable waitlist form. Connect your own Notion workspace, pick a database, and publish a public form in minutes — every submission lands straight back in Notion as a new row.

## System architecture

![System architecture sketch of WaitlistForm: a Next.js app on Vercel with landing/login, workspace builder and public form pages, backed by API routes that talk to Supabase (auth + Postgres for integrations, forms and submissions) and the Notion API (OAuth, database schema, page creation)](docs/architecture.png)

## How it works

1. **Connect Notion** — the form owner signs in and authorizes the app through Notion's OAuth flow. The access token (and the database they choose to sync with) is saved in Supabase.
2. **Design the form** — the builder reads the live schema of the chosen database and lets the owner customize branding and copy, then publishes it to a shareable link (`/w/<slug>`).
3. **Collect submissions** — a visitor opens the link, fills out the form, and `/api/submit` creates a new page in the owner's Notion database in real time. The email is also logged in Supabase to catch duplicates.

## Stack

- [Next.js](https://nextjs.org) (App Router) — hosted on Vercel
- [Supabase](https://supabase.com) — auth + Postgres (with row-level security)
- [Notion API](https://developers.notion.com) — OAuth2 + REST
- Tailwind CSS

## Getting started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You'll need a Supabase project and a public Notion integration configured — see `.env.local` for the required environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NOTION_CLIENT_ID`, `NOTION_CLIENT_SECRET`), and `supabase-schema.sql` for the database schema.

## Deploy on Vercel

The easiest way to deploy this app is to use the [Vercel Platform](https://vercel.com/new). Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
