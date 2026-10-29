# Current HubERP Inventory

Date: 2026-05-12

## Source Reality

- The packaged desktop app is present at `HubERP Elite Enterprise.exe`.
- The distributable React bundle is in `resources/app/dist/assets/index-iV33KFrY.js`.
- `endustri-erp-src` contains Vite/Electron scaffolding and CSS, but the main React source files such as `App.jsx` and `context/AppContext` are missing.

## Confirmed Bundle Signals

The current bundle contains:

- React 19, React Router, Lucide and SheetJS/XLSX.
- Hardcoded login credentials such as `admin/1234` and `üretim/üretim123`.
- Business data stored in browser `localStorage`.
- ERP module strings for dashboard, CRM, finance, HR, purchasing, production/MRP, inventory, quality, offers, orders, assets, reports, database and settings.

## localStorage Keys Found

- `erp_attendance`
- `erp_audit_trail`
- `erp_crm`
- `erp_dof_list`
- `erp_finance`
- `erp_hrStaff`
- `erp_inventory`
- `erp_kanbanTasks`
- `erp_language`
- `erp_logs`
- `erp_machines`
- `erp_notifications`
- `erp_offers`
- `erp_orders`
- `erp_purchasing`
- `erp_quality`
- `erp_recipes`
- `erp_theme`
- `erp_traceability`
- `erp_user`

## Architectural Correction To The Earlier Plan

The old app does persist some data through `localStorage`, so the issue is not simply "data disappears on close." The production risk is that data is local-only, schemaless, unaudited, easy to corrupt, and cannot support concurrent users or server-side validation.
