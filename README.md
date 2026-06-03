# Magic2T — ERP Mini

> Hệ thống quản lý vận hành doanh nghiệp pha chế & phân phối dầu nhớt, hóa chất

## Tech Stack

- **Monorepo**: Turborepo + pnpm workspaces
- **Frontend**: Next.js 15 (App Router) + Ant Design 5
- **Backend**: NestJS 11 + Prisma 6 + PostgreSQL 17
- **Auth**: Auth.js (NextAuth) v5
- **Validation**: Zod 3 (shared FE ↔ BE)
- **API**: REST + OpenAPI (Swagger)
- **CI/CD**: GitHub Actions
- **Deployment**: Docker + VPS

## Project Structure

```
magic2t/
├── apps/
│   ├── web/          # Admin Dashboard (Next.js)
│   ├── storefront/   # Customer PWA (Next.js)
│   └── api/          # Backend API (NestJS)
├── packages/
│   ├── shared-types/  # Shared TypeScript types
│   ├── validators/    # Shared Zod schemas
│   ├── utils/         # Shared utilities
│   └── eslint-config/ # Shared ESLint configs
└── tooling/
    ├── typescript/    # Shared tsconfig
    └── prettier/      # Shared prettier config
```

## Getting Started

### Prerequisites

- Node.js >= 22
- pnpm >= 10
- Docker & Docker Compose

### Setup

```bash
# Install dependencies
pnpm install

# Copy environment variables

cp .env.example .env

# Start PostgreSQL
docker compose up postgres -d

# Run database migrations
pnpm --filter @magic2t/api prisma:migrate

# Start all apps in dev mode
pnpm dev
```

### Scripts

| Command           | Description                        |
| ----------------- | ---------------------------------- |
| `pnpm dev`        | Start all apps in development mode |
| `pnpm build`      | Build all apps                     |
| `pnpm lint`       | Lint all packages                  |
| `pnpm type-check` | TypeScript check all packages      |
| `pnpm test`       | Run all tests                      |
| `pnpm format`     | Format all files with Prettier     |

## Commit Convention

This project uses [Conventional Commits](https://www.conventionalcommits.org/) with mandatory scope:

```
feat(orders): add shipping tracking
fix(inventory): resolve stock mismatch
chore(deps): bump prisma to v6.2
```

## License

Private — All rights reserved.
