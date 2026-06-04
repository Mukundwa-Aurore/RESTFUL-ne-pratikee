# Database backups — TZW LTD Fire Extinguisher System

## What is included in this project

| File | Purpose |
|------|---------|
| `../schema_reference.sql` | Full **schema** from all Prisma migrations (structure only) |
| `fire_extinguisher_db_*.sql` | **Full backups** (schema + data) created by `scripts/backup-database.ps1` |
| Prisma migrations | `backend/prisma/migrations/` — source of truth for schema changes |

## Create a full SQL backup (schema + data)

**Windows (PowerShell):**

```powershell
cd "c:\Users\admin\Documents\RESTFUL NE"
.\scripts\backup-database.ps1
```

Output: `database/backups/fire_extinguisher_db_YYYYMMDD_HHMMSS.sql`

**Requirements:** PostgreSQL installed, `pg_dump` on PATH, database running, `backend/.env` with valid `DATABASE_URL`.

## Restore from backup

```powershell
.\scripts\restore-database.ps1 -BackupFile "database\backups\fire_extinguisher_db_20260603_120000.sql"
```

## Fresh database (no backup file)

```bash
cd backend
npx prisma migrate deploy
npm run prisma:seed
```

## Manual pg_dump (alternative)

```bash
pg_dump -h localhost -p 5432 -U postgres -d fire_extinguisher_db -F p -f database/backups/manual_backup.sql
```

## Before your presentation

1. Run `.\scripts\backup-database.ps1` so a dated `.sql` file exists in this folder.
2. Keep `schema_reference.sql` in version control for schema-only recovery.
3. Do **not** commit `.env` or backups containing real passwords.
