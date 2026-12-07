# FundUs

India-focused crowdfunding platform with **0% platform commission**.

Campaign submissions are open to everyone. Campaigns require **manual admin approval** and identity verification before going public. The MVP uses **external donation links**. Foreign donations are disabled. Optional ads (future) must never interrupt donation flows.

## Status

**Phases 1.0 – 2.0 (frontend)** — Design system, public site, auth UI, campaign wizard, account area, and admin review UI are implemented with **demo data**. No live payments, auth backend, or Supabase integration yet.

## Tech stack

- Next.js 15.5.29 (App Router)
- TypeScript (strict)
- Tailwind CSS + CSS variables design tokens
- Lucide React icons
- React Hook Form + Zod (available for forms)
- Inter + Manrope (Google Fonts)

## Getting started

```bash
git clone https://github.com/ar5813053-droid/FundUs.git
cd FundUs
npm ci
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |

## Product rules (do not change)

- **0% platform commission** (gateway fees may still apply on external links)
- Campaigns public only after **admin approval**
- **External** donation links in MVP
- **Foreign donations disabled**
- Ads never near donate actions or inside payment flows

## Demo content

Campaign listings use clearly labelled sample data. Admin approve/reject and auth flows are **simulated in the browser** and do not persist to a database.

## Environment

See `.env.example`. Never commit real secrets. Service-role keys must stay server-side only (future phases).

## License

See [LICENSE](./LICENSE).
