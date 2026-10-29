param(
  [switch]$NoDesktop,
  [switch]$OpenDockerInstaller
)

$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$envFile = Join-Path $root ".env"
$envExample = Join-Path $root ".env.example"
$desktopExe = Join-Path $root "release-desktop\HubERP Web 1.0-win-x64\HubERP Web 1.0.exe"
$dockerInstaller = "G:\endustri-erp\tools\Docker Desktop Installer.exe"

function Write-Step($message) {
  Write-Host ""
  Write-Host "==> $message" -ForegroundColor Cyan
}

function Wait-HttpOk($url, $seconds) {
  $deadline = (Get-Date).AddSeconds($seconds)
  do {
    try {
      $response = Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 4
      if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 300) {
        return $true
      }
    } catch {
      Start-Sleep -Seconds 2
    }
  } while ((Get-Date) -lt $deadline)

  return $false
}

Set-Location $root

if (!(Test-Path -LiteralPath $envFile)) {
  Copy-Item -LiteralPath $envExample -Destination $envFile
  Write-Step ".env olusturuldu"
}

$docker = Get-Command docker -ErrorAction SilentlyContinue
if (!$docker) {
  Write-Host "Docker bulunamadi. HubERP API ve PostgreSQL icin Docker Desktop gerekli." -ForegroundColor Yellow
  if (Test-Path -LiteralPath $dockerInstaller) {
    Write-Host "Installer hazir: $dockerInstaller"
    if ($OpenDockerInstaller) {
      Start-Process -FilePath $dockerInstaller -ArgumentList @("install", "--user") -Wait
      Write-Host "Kurulum bittiyse Docker Desktop'i acip ilk kurulum adimlarini tamamlayin, sonra bu scripti tekrar calistirin."
    } else {
      Write-Host "Kurmak icin:"
      Write-Host "powershell -ExecutionPolicy Bypass -File scripts\start-huberp.ps1 -OpenDockerInstaller"
    }
  } else {
    Write-Host "Docker Desktop installer bulunamadi. Docker Desktop kurulduktan sonra bu script tekrar calistirilmali."
  }
  exit 1
}

Write-Step "Docker servisleri baslatiliyor"
docker compose up -d --build postgres api

Write-Step "API health bekleniyor"
if (!(Wait-HttpOk "http://localhost:3000/api/health" 120)) {
  docker compose logs --tail=80 api
  throw "HubERP API 120 saniye icinde hazir olmadi."
}

Write-Step "Seed/demo verisi yukleniyor"
docker compose exec -T api npx tsx apps/api/prisma/seed.ts

Write-Step "HubERP API hazir"
Write-Host "API: http://localhost:3000/api"
Write-Host "OpenAPI: http://localhost:3000/docs"
Write-Host "Kullanıcı: admin"
Write-Host "Şifre: ChangeMe!2026"

if (!$NoDesktop) {
  if (!(Test-Path -LiteralPath $desktopExe)) {
    Write-Step "Desktop paket bulunamadi, paketleniyor"
    npm run build:desktop
  }
  Write-Step "Desktop uygulama aciliyor"
  Start-Process -FilePath $desktopExe -WorkingDirectory (Split-Path $desktopExe)
}
