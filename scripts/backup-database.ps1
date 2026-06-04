# TZW LTD — PostgreSQL backup script (Windows)
# Creates a full SQL dump in database/backups/

param(
    [string]$OutputDir = "$PSScriptRoot\..\database\backups"
)

$ErrorActionPreference = "Stop"
$backendEnv = Join-Path $PSScriptRoot "..\backend\.env"

if (-not (Test-Path $backendEnv)) {
    Write-Host "ERROR: backend/.env not found. Set DATABASE_URL first." -ForegroundColor Red
    exit 1
}

$envLine = Get-Content $backendEnv | Where-Object { $_ -match '^DATABASE_URL=' } | Select-Object -First 1
if (-not $envLine) {
    Write-Host "ERROR: DATABASE_URL missing in backend/.env" -ForegroundColor Red
    exit 1
}

$url = ($envLine -replace '^DATABASE_URL=', '').Trim().Trim('"').Trim("'")
$url = $url -replace '\?.*$', ''  # remove ?schema=public for pg_dump compatibility

New-Item -ItemType Directory -Force -Path $OutputDir | Out-Null
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$outFile = Join-Path $OutputDir "fire_extinguisher_db_$timestamp.sql"

Write-Host "Backing up database to:" -ForegroundColor Cyan
Write-Host $outFile

& pg_dump --dbname="$url" --format=plain --no-owner --no-acl --file="$outFile"

if ($LASTEXITCODE -eq 0) {
    Write-Host "Backup completed successfully." -ForegroundColor Green
    Write-Host "Size: $((Get-Item $outFile).Length) bytes"
} else {
    Write-Host "pg_dump failed. Install PostgreSQL client tools and ensure the server is running." -ForegroundColor Red
    Write-Host "Schema-only fallback: use database/schema_reference.sql" -ForegroundColor Yellow
    exit 1
}
