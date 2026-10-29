# On-Prem Deployment Notes

## Baseline Topology

- PostgreSQL on the company server or managed internal VM.
- NestJS API behind an internal reverse proxy.
- React static build served by Nginx, IIS, or the same reverse proxy.
- Optional `HubERP Web 1.0.exe` desktop wrapper for users who prefer a desktop launcher.
- Daily PostgreSQL backups stored on a separate disk/share.

## Required Secrets

Set these per environment:

- `DATABASE_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `WEB_ORIGIN`

## Backup Smoke Test

1. Run `pg_dump` against the production database.
2. Restore into a staging database.
3. Start API against the staging database.
4. Log in and validate dashboard totals, inventory rows, audit rows and one production order.

PowerShell helpers:

```powershell
npm run backup:db
npm run restore:db -- -BackupFile .\backups\huberp-YYYYMMDD-HHMMSS.sql
```

Full local stack:

```powershell
.\scripts\start-huberp.ps1
```

The desktop EXE is a launcher for the packaged web UI. PostgreSQL and the API must be running before login works. The start script brings up `postgres` and `api`, waits for `http://localhost:3000/api/health`, runs the seed, and then opens the desktop wrapper.

## Hardening Checklist

- Use HTTPS even on the LAN.
- Rotate the default admin password during commissioning.
- Restrict database access to API host only.
- Keep `NODE_ENV=production`.
- Do not expose `/docs` outside the trusted internal network.
- Keep the legacy `HubERP Elite Enterprise.exe` installed separately until production cutover is accepted.
