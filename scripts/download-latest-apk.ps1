# Downloads latest Foodmap debug APK into releases/foodmap-debug.apk
$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$releasesDir = Join-Path $root "releases"
$outApk = Join-Path $releasesDir "foodmap-debug.apk"

$repo = "krapuchino83/foodmapNEW"
$tag = "foodmap-debug"
$assetName = "app-debug.apk"
$url = "https://github.com/$repo/releases/download/$tag/$assetName"

New-Item -ItemType Directory -Force -Path $releasesDir | Out-Null

Write-Host "Downloading $url ..."
try {
  Invoke-WebRequest -Uri $url -OutFile $outApk -Headers @{ "User-Agent" = "Foodmap-Local" }
} catch {
  Write-Host ""
  Write-Host "APK not found yet. Possible reasons:"
  Write-Host "  - GitHub is still building (wait 5-10 min after push)"
  Write-Host "  - Release not published yet (need one successful CI run with new workflow)"
  Write-Host ""
  Write-Host "Check: https://github.com/$repo/actions"
  exit 1
}

$sizeMb = [math]::Round((Get-Item $outApk).Length / 1MB, 2)
Write-Host "Saved: $outApk ($sizeMb MB)"
Write-Host "Copy this file to your phone and install."
