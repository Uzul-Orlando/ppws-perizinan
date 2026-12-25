$ErrorActionPreference = "Stop"

$root = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
Set-Location $root

foreach ($type in @("css", "js")) {
    $source = "resources/$type/admin"
    $target = "public/assets/$type/admin"

    if (!(Test-Path $source)) {
        throw "Source not found: $source"
    }

    New-Item -ItemType Directory -Path $target -Force |
        Out-Null

    Get-ChildItem $source -File -Recurse |
        ForEach-Object {
            $relative = $_.FullName.Substring(
                (Resolve-Path $source).Path.Length
            ).TrimStart('\','/')

            $destination = Join-Path $target $relative

            New-Item -ItemType Directory `
                -Path (Split-Path $destination) `
                -Force | Out-Null

            Copy-Item $_.FullName $destination -Force

            Write-Host "[SYNC] $type/$relative"
        }
}

Write-Host "ADMIN ASSET SYNC: PASS" -ForegroundColor Green