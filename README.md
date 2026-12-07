# FundUs

Global crowdfunding with **0% platform commission**. Organizers supply payment instructions; donors submit proof; **only verified donations** increase raised totals.

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind
- Supabase Auth, Postgres (RLS), Storage (`campaign-media`, `donation-receipts`)

## Setup

```bash
cp .env.example .env.local
# Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (publishable/anon only)
npm ci
npm run dev
```

Configure Supabase Auth redirect URLs to include:

- `http://localhost:3000/auth/callback`
- Production: `https://<your-domain>/auth/callback`

Contact: **fundus@outlook.in**

## Security

- Never commit service-role keys or `.env.local`
- Admin routes under `/ops-console` require `profiles.role = admin` (middleware + RLS)
- Receipts use private storage bucket

## License

See [LICENSE](./LICENSE).
