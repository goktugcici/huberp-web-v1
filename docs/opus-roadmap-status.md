# Opus Roadmap Status

Date: 2026-05-13

## Current Position

HubERP Web 1.0 is now implemented as a separate source line under `G:\endustri-erp\huberp-web-v1`. The legacy `HubERP Elite Enterprise.exe` and its packaged resources remain untouched.

## Phase Status

| Opus Phase | Status | Notes |
| --- | --- | --- |
| Faz 0 - Current inventory | Done | Legacy bundle, missing React source files, localStorage keys and hardcoded auth were documented. |
| Faz 1 - Core infrastructure | Mostly done | Monorepo, React web, NestJS API, Prisma schema, seed data, JWT/Argon2id, RBAC, audit log, full Docker Compose stack, backup/restore scripts and separate desktop wrapper are present. Docker runtime validation still needs a machine with Docker installed. |
| Faz 2 - Production strength | In progress | BOM, work orders, MRP-lite, warehouse-based stock balances, stock transfers, quality queue, production completion, OEE persistence/trends, Gantt-lite schedule view and LOT/barcode/QR traceability now exist. Advanced finite-capacity scheduling and direct device integrations remain future work. |
| Faz 3 - Integrations | Not started | e-Fatura/e-Arşiv, accounting integrations, e-mail and webhook gateway remain future work. |
| Faz 4 - AI and analytics | Not started | Current reports include dashboard and profitability. Forecasting, anomaly detection and natural language reporting remain future work. |
| Faz 5 - Enterprise scaling | Started lightly | On-prem deployment docs and desktop wrapper exist. Multi-tenant SaaS, mobile, i18n and full CI/CD hardening remain future work. |

## Delivered In This Source Line

- `apps/web`: React + Vite + TypeScript web ERP shell.
- `apps/api`: NestJS + Prisma API with REST/OpenAPI, auth, RBAC and audit.
- `packages/shared`: shared ERP roles, permissions and calculations.
- `apps/desktop`: separate secure Electron launcher named `HubERP Web 1.0.exe`.
- Seed model: accounts, warehouses, products, lots, BOM, purchasing, sales, production, quality, finance, notifications and audit.
- Admin user management: create users, assign RBAC roles and activate/deactivate accounts.
- DTO validation: write endpoints now use class-validator DTOs instead of accepting schemaless bodies.
- Production strength: OEE records, Gantt-lite work order plan, product barcode/QR fields, LOT search and traceability events.
- Multi-warehouse inventory: warehouse cards, warehouse balances, receiving warehouse selection and transfer request/completion flow.
- Shop-floor ergonomics: OEE trend endpoint/panel and keyboard-wedge barcode/QR scan flow with recent scan history.
- Prisma migration: initial SQL migration is present for Docker `migrate deploy`.
- Tests: shared calculation tests and API contract calculation tests.

## Remaining Highest-Value Work

1. Install/start Docker Desktop and validate `docker compose up -d --build`.
2. Add Playwright E2E once Docker/PostgreSQL is available on the target machine.
3. Add database-backed system settings and backup schedule management UI.
4. Extend production further: finite-capacity planning, scanner station profiles, OEE trend drill-down and live shop-floor boards.
5. Start Phase 3 integrations: e-Fatura/e-Arşiv provider abstraction and accounting export contracts.

## Verification

- `npm test`: passed, 7 tests total.
- `npm run build`: passed.
- `npm --workspace apps/desktop run build`: passed.
- `npm run db:generate`: passed after multi-warehouse schema changes.
- Browser smoke test: login screen rendered.
- Docker compose runtime test: not run on this machine because Docker is not installed or not on `PATH`.
- Docker Desktop installer downloaded to `G:\endustri-erp\tools\Docker Desktop Installer.exe`.
