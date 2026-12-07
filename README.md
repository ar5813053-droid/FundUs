# FundUs

Global crowdfunding platform with **0% platform commission**.

Campaigns require manual approval before public listing. Organizers supply payment links/instructions. Donors pay externally and submit proof; **only verified donations** increase raised totals. FundUs does not process or hold funds.

## Stack

Next.js 15 (App Router), TypeScript, Tailwind CSS, Lucide, React Hook Form, Zod.

## Setup

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Contact: **fundus@outlook.in**

## Notes

- Frontend includes donation flow UI, media carousel, multi-currency display, and verification dashboards as **demos** (not persisted backends).
- Operations UI is not linked from public navigation; URL secrecy is not authentication.
- Never commit secrets.

## License

See [LICENSE](./LICENSE).
