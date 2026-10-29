# HubERP Web 1.0

HubERP Web, eski Electron bundle davranışını referans alarak temiz kaynak kodla yeniden kurulan on-prem, çok kullanıcılı ERP hattıdır.

## Neler Geldi

- `apps/api`: NestJS + Prisma + PostgreSQL API
- `apps/web`: React + Vite + TypeScript web uygulaması
- `packages/shared`: ortak roller, durumlar, tipler ve hesaplama yardımcıları
- Docker Compose ile yerel PostgreSQL
- Seed verisi: eski demo/localStorage modelini temsil eden başlangıç ERP verileri
- JWT access/refresh auth, Argon2id parola hash, RBAC ve audit log altyapısı
- Faz 2 başlangıcı: OEE kayıtları, Gantt-lite üretim planı, LOT/barkod/QR izlenebilirlik

## Başlatma

En kolay yol:

```powershell
.\scripts\start-huberp.ps1
```

veya Windows'ta çift tıklama:

```text
G:\endustri-erp\huberp-web-v1\Start HubERP Web 1.0.cmd
G:\endustri-erp\huberp-web-v1\HubERP Web 1.0 Başlat.cmd
```

Bu başlatıcı Docker Compose ile PostgreSQL + API servislerini açar, migration/seed işlemini yapar ve desktop uygulamayı başlatır. Docker Desktop kurulu değilse `G:\endustri-erp\tools\Docker Desktop Installer.exe` yolundaki installer'ı gösterir.

Manuel geliştirme modu:

```powershell
npm install
Copy-Item .env.example .env
docker compose up -d postgres
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Varsayılan kullanıcı:

- Kullanıcı: `admin`
- Şifre: `ChangeMe!2026`

Web: `http://localhost:5173`
API: `http://localhost:3000/api`
OpenAPI: `http://localhost:3000/docs`

## On-Prem Stack

Docker kurulu makinede tüm servisleri birlikte çalıştırmak için:

```powershell
Copy-Item .env.example .env
docker compose up -d --build
npm run db:seed
```

Web arayüzü: `http://localhost:8080`

## Ticari Hazırlık

Satılabilir kurulum hattı için uygulamada `Ticari Hazırlık` ekranı bulunur. Bu ekran `/api/system/readiness` endpoint'inden lisans, kurulum modu, yedekleme, import ve hukuki paket durumunu okur.

Canlı/pilot müşteri kurulumunda `.env` içindeki şu alanlar müşteri bazlı doldurulmalıdır:

```text
HUBERP_DEPLOYMENT_MODE=PILOT veya PRODUCTION
HUBERP_EDITION=Production
HUBERP_CUSTOMER_NAME=Firma Unvani
HUBERP_INSTALLATION_ID=customer-short-code
HUBERP_LICENSE_KEY=lisans-anahtari
HUBERP_BACKUP_ENABLED=true
HUBERP_BACKUP_PATH=G:\huberp-backups
```

Detaylı ticari uygulama planı: `docs/commercialization-implementation.md`

Bu makinede Docker yoksa installer hazır:

```text
G:\endustri-erp\tools\Docker Desktop Installer.exe
```

Docker Desktop Windows kurulumunda Docker'ın önerdiği per-user kurulum komutu:

```powershell
Start-Process 'G:\endustri-erp\tools\Docker Desktop Installer.exe' -Wait -ArgumentList 'install', '--user'
```

Kurulumdan sonra Docker Desktop'ı başlatıp lisans/WSL2 adımlarını tamamlamak gerekir.

Veritabanı yedeği:

```powershell
npm run backup:db
```

Geri yükleme:

```powershell
npm run restore:db -- -BackupFile .\backups\huberp-YYYYMMDD-HHMMSS.sql
```

## Ayrı Desktop Paket

Mevcut `G:\endustri-erp\HubERP Elite Enterprise.exe` dosyasına dokunulmaz. Yeni web hattı ayrı paketlenir:

```powershell
npm run build:desktop
```

Çıktı:

```text
G:\endustri-erp\huberp-web-v1\release-desktop\HubERP Web 1.0-win-x64\HubERP Web 1.0.exe
```

Bu EXE web arayüzünü paketler. İş verisi için API/PostgreSQL servisleri ayrıca çalışır durumda olmalıdır; `file://` paketinden açıldığında client varsayılan olarak `http://localhost:3000/api` adresini kullanır.

EXE giriş ekranında `API servisine ulaşılamıyor` mesajı görülürse önce `HubERP Web 1.0 Başlat.cmd` çalıştırılmalıdır.

## Test Süreci

Temel unit/API contract testleri:

```powershell
npm test
```

Production build ve desktop paket testi:

```powershell
npm run build
npm --workspace apps/desktop run build
```

Çalışan Docker/PostgreSQL/API üstünde smoke test:

```powershell
npm run test:smoke
```

Bu smoke test şunları doğrular: Docker servisleri, API health, admin login, dashboard, ürünler, depolar, depo bakiyeleri, OEE trend, izlenebilirlik sorgusu, desktop `file://` CORS uyumu, paketli asset yolu ve desktop proses başlangıcı.

Canlı API/PostgreSQL üzerinde uçtan uca iş akışı testi:

```powershell
npm run test:workflow
```

Bu workflow test `TST-...` prefixli test kayıtları oluşturur ve şunları doğrular: satınalma-mal kabul-stok-kalite-finans, satış-teklif-sipariş-finans, üretim-start-complete-kalite-lot-izlenebilirlik, depo transferi ve audit kaydı.

## Üretim Notu

V1 tek şirket/on-prem kabulüyle tasarlandı. Multi-tenant SaaS, e-Fatura/e-Arşiv ve gerçek zamanlı WebSocket sonraki fazlara bırakıldı.
