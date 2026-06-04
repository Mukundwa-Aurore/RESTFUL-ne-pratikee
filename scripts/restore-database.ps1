# TZW LTD — Restore PostgreSQL from SQL backup
# Usage: .\scripts\restore-database.ps1 -BackupFile "database\backups\fire_extinguisher_db_20260603.sql"

param(
    [Parameter(Mandatory = $true)]
    [string]$BackupFile
)

$ErrorActionPreference = "Stop"
$backendEnv = Join-Path $PSScriptRoot "..\backend\.env"

if (-not (Test-Path $BackupFile)) {
    Write-Host "ERROR: Backup file not found: $BackupFile" -ForegroundColor Red
    exit 1
}

$envLine = Get-Content $backendEnv | Where-Object { $_ -match '^DATABASE_URL=' } | Select-Object -First 1
$url = ($envLine -replace '^DATABASE_URL=', '').Trim().Trim('"').Trim("'")

$confirm = Read-Host "This will run SQL against your DATABASE_URL database. Continue? (yes/no)"
if ($confirm -ne 'yes') { exit 0 }

Write-Host "Restoring from $BackupFile ..." -ForegroundColor Cyan
& psql $url -f $BackupFile

if ($LASTEXITCODE -eq 0) {
    Write-Host "Restore completed." -ForegroundColor Green
} else {
    Write-Host "Restore failed." -ForegroundColor Red
    exit 1
}
