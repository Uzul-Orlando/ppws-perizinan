$ErrorActionPreference = "Stop"

$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
Set-Location $root

php artisan view:cache

if ($LASTEXITCODE -ne 0) {
    throw "Blade compilation failed."
}

Get-ChildItem resources/js/admin -Filter "*.js" -Recurse |
    ForEach-Object {
        node --check $_.FullName

        if ($LASTEXITCODE -ne 0) {
            throw "Invalid JavaScript: $($_.Name)"
        }

        Write-Host "[PASS] $($_.Name)"
    }

$url = "http://127.0.0.1:8000"

$page = Invoke-WebRequest `
    "$url/admin/dashboard" `
    -UseBasicParsing -TimeoutSec 15

if ($page.StatusCode -ne 200) {
    throw "Dashboard HTTP failed."
}

$css = Invoke-WebRequest `
    "$url/assets/css/admin/dashboard.css" `
    -UseBasicParsing -TimeoutSec 15

if ($css.StatusCode -ne 200 -or
    $css.Headers["Content-Type"] -notmatch "text/css" -or
    $css.Content.Length -eq 0) {
    throw "Dashboard CSS failed."
}

Write-Host "ADMIN FRONTEND VALIDATION: PASS" -ForegroundColor Green