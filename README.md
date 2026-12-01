# 🏭 HubERP Web 1.0 — On-Prem Çok Kullanıcılı Üretim & ERP Platformu

**HubERP Web**, üretim planlama, stok/depo, kalite, OEE takibi ve LOT/barkod/QR izlenebilirlik süreçlerini tek çatı altında toplayan on-prem, çok kullanıcılı bir ERP platformudur.

![HubERP Web Demo](docs/screenshots/huberp_demo.gif)

| Canlı Operasyon Dashboard | Gantt-Lite Üretim & İş Emri | OEE Trend & Makine Skoru | LOT / Barkod / QR İzlenebilirlik |
| :---: | :---: | :---: | :---: |
| ![Dashboard](docs/screenshots/huberp_dashboard.png) | ![Production](docs/screenshots/huberp_production.png) | ![OEE](docs/screenshots/huberp_oee.png) | ![Traceability](docs/screenshots/huberp_traceability.png) |

---

## 🏗️ Monorepo Mimarisi & Teknoloji Yığını

- **`apps/api`:** NestJS + Prisma ORM + PostgreSQL REST API (Swagger/OpenAPI `/docs`)
- **`apps/web`:** React 19 + Vite + TypeScript yönetim arayüzü
- **`apps/desktop`:** Electron masaüstü kabuğu
- **`packages/shared`:** Ortak RBAC rolleri, durum tipleri ve OEE/hesaplama yardımcıları
- **Güvenlik & Altyapı:** JWT access/refresh token, **Argon2id** parola hashleme, rol tabanlı erişim kontrolü (**RBAC**), audit log ve **Docker Compose** (PostgreSQL + API + Web)

---

## ⚙️ Öne Çıkan Endüstri Mühendisliği & ERP Modülleri

1. **Üretim Planlama & Gantt-Lite:** BOM/reçete referanslı iş emirleri, istasyon planlama ve zaman çizelgesi görünümü.
2. **OEE & Ekipman Performansı:** Availability × Performance × Quality formülüyle makine/vardiya bazlı OEE kayıtları ve trend analizi.
3. **LOT / Barkod / QR İzlenebilirlik:** Hammadde çıkışından üretim iş emrine ve final kalite onayına kadar tam üretim soyağacı.
4. **Stok, Depo & Finans:** Çoklu depo transferleri, kritik stok uyarıları, satınalma, satış, cari hesaplar ve ticari kurulum hazırlık kontrolü (`/api/system/readiness`).

---

## 🛠️ Hızlı Başlangıç (Geliştirme & On-Prem Docker)

### Yerel Geliştirme

```bash
npm install
cp .env.example .env
docker compose up -d postgres
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

* **Web Arayüzü:** `http://localhost:5173`
* **API:** `http://localhost:3000/api`
* **OpenAPI / Swagger:** `http://localhost:3000/docs`
* **Varsayılan Seed Giriş:** `admin` / `ChangeMe!2026`

### Tam On-Prem Stack (Docker Compose)

```bash
cp .env.example .env
docker compose up -d --build
npm run db:seed
```

### Testler & Doğrulama

```bash
npm test          # packages/shared ve apps/api testleri
npm run build     # shared + api + web production build
```

---

## 👨‍💻 Geliştirici
* **Göktuğ Cici** ([@goktugcici](https://github.com/goktugcici))
