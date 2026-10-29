$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$releaseRoot = Join-Path $root "release-desktop"
$target = Join-Path $releaseRoot "HubERP Web 1.0-win-x64"
$electronDist = Join-Path $root "node_modules\electron\dist"
$webDist = Join-Path $root "apps\web\dist"
$desktopApp = Join-Path $root "apps\desktop"

if (!(Test-Path -LiteralPath (Join-Path $electronDist "electron.exe"))) {
  throw "Electron runtime not found. Run npm --workspace @huberp/desktop install first."
}

if (!(Test-Path -LiteralPath (Join-Path $webDist "index.html"))) {
  throw "Web build not found. Run npm run build first."
}

$resolvedReleaseRoot = if (Test-Path -LiteralPath $releaseRoot) { (Resolve-Path -LiteralPath $releaseRoot).Path } else { $releaseRoot }
$resolvedRoot = (Resolve-Path -LiteralPath $root).Path

if ((Test-Path -LiteralPath $target)) {
  $resolvedTarget = (Resolve-Path -LiteralPath $target).Path
  if (!$resolvedTarget.StartsWith($resolvedRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to clean target outside project: $resolvedTarget"
  }
  Remove-Item -LiteralPath $resolvedTarget -Recurse -Force
}

New-Item -ItemType Directory -Force -Path $target | Out-Null
Copy-Item -Path (Join-Path $electronDist "*") -Destination $target -Recurse -Force

$exe = Join-Path $target "electron.exe"
$renamedExe = Join-Path $target "HubERP Web 1.0.exe"
if (Test-Path -LiteralPath $renamedExe) {
  Remove-Item -LiteralPath $renamedExe -Force
}
Rename-Item -LiteralPath $exe -NewName "HubERP Web 1.0.exe"

$resources = Join-Path $target "resources"
$appDir = Join-Path $resources "app"
$webDir = Join-Path $resources "web"
New-Item -ItemType Directory -Force -Path $appDir, $webDir | Out-Null

Copy-Item -LiteralPath (Join-Path $desktopApp "main.cjs") -Destination $appDir -Force
Copy-Item -LiteralPath (Join-Path $desktopApp "preload.cjs") -Destination $appDir -Force
@"
{
  "name": "huberp-web-desktop-runtime",
  "version": "1.0.0",
  "main": "main.cjs"
}
"@ | Set-Content -LiteralPath (Join-Path $appDir "package.json") -Encoding UTF8

Copy-Item -Path (Join-Path $webDist "*") -Destination $webDir -Recurse -Force

Write-Host "Created portable desktop package:"
Write-Host $target
Write-Host "Run: $renamedExe"
