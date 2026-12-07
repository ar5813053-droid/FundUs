# FundUs

India-focused crowdfunding platform with **0% platform commission**.

Campaign submissions are open to everyone. Campaigns require manual admin approval and identity verification before going public. External donation payment links are used in the initial MVP. Foreign donations are disabled initially.

## Status

**Phase 1.0 — Project Foundation** (current)

Later phases will add authentication, Supabase integration, campaign management, admin tools, and more.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Forms & Validation:** React Hook Form + Zod
- **Icons:** Lucide React
- **Linting / Formatting:** ESLint + Prettier
- **CI:** GitHub Actions
- **Deployment target:** Vercel

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Setup

```bash
# Clone the repository
git clone https://github.com/ar5813053-droid/FundUs.git
cd FundUs

# Install dependencies
npm ci

# Copy environment template
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command            | Description                    |
|--------------------|--------------------------------|
| `npm run dev`      | Start development server       |
| `npm run build`    | Production build               |
| `npm run start`    | Start production server        |
| `npm run lint`     | Run ESLint                     |
| `npm run typecheck`| TypeScript type checking       |
| `npm run format`   | Format with Prettier           |

## Project Structure

```
src/
├── app/                 # Next.js App Router pages & layouts
├── components/
│   ├── ui/              # Primitive UI components
│   ├── layout/          # Layout components (header, footer, etc.)
│   └── shared/          # Shared composite components
├── features/            # Feature modules
│   ├── auth/
│   ├── profiles/
│   └── admin/
├── lib/
│   ├── supabase/        # Supabase client helpers (future)
│   ├── validation/      # Zod schemas
│   └── security/        # Security utilities
├── config/              # App configuration
├── types/               # Shared TypeScript types
└── hooks/               # Custom React hooks

public/                  # Static assets
.github/workflows/       # CI pipelines
supabase/migrations/     # Database migrations (future)
tests/                   # Tests (future)
```

## Environment Variables

See `.env.example` for the full list of placeholder variables.  
**Never commit real secrets.** Service-role keys must remain server-side only.

## Security Notes (Phase 1.0)

- No authentication or database integration yet.
- No secrets are committed.
- CI runs without real Supabase or third-party credentials.

## License

See [LICENSE](./LICENSE).

## Contributing

1. Create a feature branch from `main` (e.g. `feature/phase-1.0-foundation`).
2. Make changes and open a pull request.
3. Do not push directly to `main`.
