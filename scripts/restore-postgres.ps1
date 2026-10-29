param(
  [Parameter(Mandatory = $true)]
  [string]$BackupFile
)

$ErrorActionPreference = "Stop"

$resolvedBackup = Resolve-Path -LiteralPath $BackupFile
$container = if ($env:HUBERP_DB_CONTAINER) { $env:HUBERP_DB_CONTAINER } else { "huberp-postgres" }
$database = if ($env:HUBERP_DB_NAME) { $env:HUBERP_DB_NAME } else { "huberp" }
$user = if ($env:HUBERP_DB_USER) { $env:HUBERP_DB_USER } else { "huberp" }

Get-Content -Raw -LiteralPath $resolvedBackup | docker exec -i $container psql -U $user -d $database

Write-Host "Restore completed from:"
Write-Host $resolvedBackup
