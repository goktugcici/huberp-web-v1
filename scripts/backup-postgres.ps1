$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$backupDir = Join-Path $root "backups"
$container = if ($env:HUBERP_DB_CONTAINER) { $env:HUBERP_DB_CONTAINER } else { "huberp-postgres" }
$database = if ($env:HUBERP_DB_NAME) { $env:HUBERP_DB_NAME } else { "huberp" }
$user = if ($env:HUBERP_DB_USER) { $env:HUBERP_DB_USER } else { "huberp" }
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backupFile = Join-Path $backupDir "huberp-$stamp.sql"

New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

docker exec $container pg_dump -U $user -d $database --clean --if-exists --no-owner | Set-Content -LiteralPath $backupFile -Encoding UTF8

Write-Host "Backup created:"
Write-Host $backupFile
