# HubERP Web 1.0 Commercialization Implementation Plan

## Goal

Turn the working HubERP Web 1.0 on-prem ERP into a sellable product line for manufacturing SMEs.

The immediate commercial target is not generic SaaS. The target is a supported on-prem installation with PostgreSQL, API, web UI, optional desktop wrapper, setup service, training, backup policy, and annual maintenance.

## Product Positioning

HubERP Web 1.0 should be sold as:

- On-prem web ERP for manufacturing SMEs.
- Strong fit for companies moving away from Excel, old desktop stock tools, or disconnected accounting workflows.
- Core value: accounts, inventory, warehouses, purchasing, sales, production, quality, finance, traceability, reports, and audit in one local server deployment.

Avoid promising e-Fatura/e-Arsiv, accounting integrations, AI reporting, mobile apps, or SaaS multi-tenant operation as V1 included scope. Those are paid roadmap items.

## Commercial Packages

### Starter

Target: small companies needing structured stock, accounts, purchasing, sales, and finance.

Included modules:

- Dashboard
- Accounts
- Inventory
- Warehouses
- Purchasing
- Sales
- Finance
- Reports
- Users/RBAC
- Audit

### Production

Target: manufacturing SMEs that need shop-floor and quality tracking.

Includes Starter plus:

- Production work orders
- OEE
- Quality inspections
- LOT traceability
- MRP-lite
- Stock transfers

### Enterprise On-Prem

Target: larger or more regulated customers.

Includes Production plus:

- Custom reports
- Backup/restore validation
- Integration project planning
- SLA
- On-site installation/training
- Priority support

## Pricing Model

Use project plus annual maintenance first.

Recommended structure:

- One-time installation and onboarding fee.
- Annual license and support.
- User tier: 5, 15, 50 users.
- Optional module fees for production, quality, traceability, advanced reports, and integrations.
- Custom development billed separately.

Do not sell unlimited data migration or unlimited custom changes inside the base license.

## Commercial Readiness Sprint

### Sprint 1: Visibility and packaging

Status: started.

Implemented:

- `/api/system/readiness` endpoint.
- Web `Ticari Hazirlik` screen.
- Deployment mode environment variables.
- Customer/license environment placeholders.
- Backup/import/legal readiness indicators.

Next:

- Add first-run setup wizard.
- Add license validation file format.
- Add live/demo data separation.
- Add commercial package manifest.

### Sprint 2: Installation readiness

Deliverables:

- One-command install script for Windows Server.
- One-command start/stop scripts.
- `.env` generator for customer deployments.
- Docker health validation.
- API/database version check.
- Setup checklist output.
- Log collection script.

Acceptance criteria:

- Fresh Windows machine can be installed from a clean folder.
- Admin can reach web UI and login.
- `/api/system/readiness` returns meaningful production warnings.
- Smoke test passes after installation.

### Sprint 3: Data onboarding

Deliverables:

- CSV/Excel templates for accounts, products, warehouses, opening stock.
- Import preview UI.
- Validation errors before write.
- Import audit records.
- Rollback or dry-run mode.

Acceptance criteria:

- Customer master data can be imported without direct database edits.
- Bad rows are reported with row number and reason.
- Opening stock creates stock movements and warehouse balances.

### Sprint 4: Backup and restore

Deliverables:

- Backup UI for ADMIN role.
- Backup schedule setting.
- Restore test procedure.
- Backup retention setting.
- Disk free-space warning.

Acceptance criteria:

- Admin can create a backup from UI.
- Restore can be tested on a separate database.
- System readiness shows backup status as ready only after configuration.

### Sprint 5: Licensing

Deliverables:

- Signed license file.
- Customer name, edition, user limit, expiry date, enabled modules.
- Offline validation.
- Grace period handling.
- Admin UI warning for expiration.

Acceptance criteria:

- Without a license, system runs only in DEMO/PILOT mode.
- Expired license blocks new business mutations but allows read/export.
- License status is visible in `Ticari Hazirlik`.

### Sprint 6: Legal and sales pack

Deliverables:

- Proposal template.
- Installation scope document.
- Support SLA document.
- KVKK data processing appendix draft.
- End-user license terms draft.
- Pilot acceptance form.

Acceptance criteria:

- Every customer receives the same scope baseline.
- Custom work is listed as paid change request.
- Support boundaries are written before go-live.

## Pilot Customer Flow

1. Discovery call.
2. Process map: accounts, products, warehouses, purchasing, sales, production, quality, finance.
3. Data sample collection.
4. Demo installation.
5. Two-week parallel run with existing tools.
6. Issue log and prioritized fixes.
7. Paid go-live proposal.
8. Go-live installation.
9. Training.
10. First month support review.

## Sales Assets

Required before outbound sales:

- One-page PDF offer.
- Five-minute demo video.
- Screenshots for dashboard, stock, production, quality, traceability, audit.
- Installation checklist.
- Package comparison table.
- Reference pilot case.
- Clear pricing floor.

## Operational Rules

- Never overwrite or replace the legacy `HubERP Elite Enterprise.exe`.
- New commercial line is `HubERP Web 1.0`.
- Customer deployments should be on a separate copy/folder.
- Do not edit production database manually except emergency support with written log.
- Every go-live must have a tested backup.
- Every custom development request must be written as a scoped change.

## Metrics

Track weekly:

- New leads contacted.
- Discovery calls completed.
- Demo installations.
- Active pilots.
- Paid conversions.
- Critical defects.
- Average installation time.
- Backup test success.
- Support tickets per customer.

## 90-Day Target

- Two pilot installations.
- One paid customer.
- Installation reduced to one working day.
- Import templates ready.
- Backup/restore validated.
- Commercial readiness screen mostly green for production deployment.
- Sales pack completed.
