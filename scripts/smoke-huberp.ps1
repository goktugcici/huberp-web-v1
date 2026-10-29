param(
  [switch]$SkipDesktop
)

$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$base = "http://localhost:3000/api"
$desktopExe = Join-Path $root "release-desktop\HubERP Web 1.0-win-x64\HubERP Web 1.0.exe"
$desktopHtml = Join-Path $root "release-desktop\HubERP Web 1.0-win-x64\resources\web\index.html"

function Add-Check($checks, $name, $ok, $detail = "") {
  $checks.Add([ordered]@{ name = $name; ok = [bool]$ok; detail = $detail }) | Out-Null
}

function Invoke-Json($uri, $headers = $null) {
  if ($headers) {
    return Invoke-RestMethod -Uri $uri -Headers $headers -TimeoutSec 15
  }
  return Invoke-RestMethod -Uri $uri -TimeoutSec 15
}

Set-Location $root
$checks = [System.Collections.ArrayList]::new()

$compose = docker compose ps --format json 2>$null | ConvertFrom-Json
$postgres = @($compose | Where-Object { $_.Service -eq "postgres" })[0]
$api = @($compose | Where-Object { $_.Service -eq "api" })[0]
Add-Check $checks "docker-postgres-running" ($postgres.State -eq "running") ($postgres.Health)
Add-Check $checks "docker-api-running" ($api.State -eq "running") ($api.Health)

$health = Invoke-Json "$base/health"
Add-Check $checks "api-health" ($health.ok -eq $true) $health.service

$loginBody = @{ username = "admin"; password = "ChangeMe!2026" } | ConvertTo-Json
$session = Invoke-RestMethod -Uri "$base/auth/login" -Method Post -ContentType "application/json" -Body $loginBody -TimeoutSec 15
$headers = @{ Authorization = "Bearer $($session.accessToken)" }
Add-Check $checks "auth-login-admin" ($session.user.username -eq "admin" -and [bool]$session.accessToken) $session.user.role

$dashboard = Invoke-Json "$base/reports/dashboard" $headers
$products = Invoke-Json "$base/inventory/products" $headers
$warehouses = Invoke-Json "$base/inventory/warehouses" $headers
$balances = Invoke-Json "$base/inventory/balances" $headers
$oee = Invoke-Json "$base/production/oee/trends" $headers
$readiness = Invoke-Json "$base/system/readiness" $headers
Add-Check $checks "dashboard-data" ($dashboard.version -eq "HubERP Web 1.0") "products=$($dashboard.counts.products), accounts=$($dashboard.counts.accounts)"
Add-Check $checks "inventory-products" (@($products).Count -gt 0) "count=$(@($products).Count)"
Add-Check $checks "warehouses" (@($warehouses).Count -gt 0) "count=$(@($warehouses).Count)"
Add-Check $checks "warehouse-balances" (@($balances).Count -gt 0) "count=$(@($balances).Count)"
Add-Check $checks "oee-trends" ($oee.recordCount -ge 0) "records=$($oee.recordCount)"
Add-Check $checks "commercial-readiness" ($readiness.product -eq "HubERP Web" -and @($readiness.items).Count -ge 6) "mode=$($readiness.deploymentMode), items=$(@($readiness.items).Count)"

$scanBody = @{ code = "HUBERP:PRODUCT:MAM-001" } | ConvertTo-Json
$scan = Invoke-RestMethod -Uri "$base/traceability/scan" -Method Post -Headers $headers -ContentType "application/json" -Body $scanBody -TimeoutSec 15
Add-Check $checks "traceability-scan" ($scan.matchType -eq "PRODUCT" -and $scan.product.sku -eq "MAM-001") $scan.product.name

$corsHeaders = @{ Origin = "null"; "Access-Control-Request-Method" = "POST"; "Access-Control-Request-Headers" = "content-type" }
$cors = Invoke-WebRequest -UseBasicParsing -Uri "$base/auth/login" -Method Options -Headers $corsHeaders -TimeoutSec 15
Add-Check $checks "desktop-file-origin-cors" ($cors.StatusCode -eq 204 -and $cors.Headers["Access-Control-Allow-Origin"] -contains "null") "status=$($cors.StatusCode)"

if (Test-Path -LiteralPath $desktopHtml) {
  $html = Get-Content -LiteralPath $desktopHtml -Raw
  Add-Check $checks "desktop-relative-assets" ($html.Contains('src="./assets/') -and $html.Contains('href="./assets/')) "index.html"
} else {
  Add-Check $checks "desktop-relative-assets" $false "desktop package missing"
}

if (!$SkipDesktop) {
  if (Test-Path -LiteralPath $desktopExe) {
    $process = Start-Process -FilePath $desktopExe -WorkingDirectory (Split-Path $desktopExe) -PassThru
    Start-Sleep -Seconds 6
    $alive = Get-Process -Id $process.Id -ErrorAction SilentlyContinue
    Add-Check $checks "desktop-process-start" ([bool]$alive) "pid=$($process.Id)"
    if ($alive) {
      Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
    }
  } else {
    Add-Check $checks "desktop-process-start" $false "exe missing"
  }
}

$failed = @($checks | Where-Object { -not $_.ok })
$result = [ordered]@{
  ok = ($failed.Count -eq 0)
  failed = $failed.Count
  checks = $checks
}

$result | ConvertTo-Json -Depth 5

if ($failed.Count -gt 0) {
  exit 1
}
