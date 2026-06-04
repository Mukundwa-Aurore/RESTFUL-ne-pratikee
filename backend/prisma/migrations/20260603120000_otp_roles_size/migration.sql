-- AlterEnum
ALTER TYPE "ExtinguisherSize" ADD VALUE IF NOT EXISTS 'LB_2_5';

-- AlterTable
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email_verified" BOOLEAN NOT NULL DEFAULT false;

-- Existing seeded/admin accounts are trusted
UPDATE "users" SET "email_verified" = true WHERE "role" IN ('ADMIN', 'INSPECTOR') OR "email" = 'mukundwaa35@gmail.com';

-- Email OTP table
CREATE TABLE IF NOT EXISTS "email_otps" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "email_otps_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "email_otps_email_purpose_idx" ON "email_otps"("email", "purpose");

-- Inspection requests (who filed the request)
ALTER TABLE "inspections" ADD COLUMN IF NOT EXISTS "requested_by_id" TEXT;

ALTER TABLE "inspections" DROP CONSTRAINT IF EXISTS "inspections_requested_by_id_fkey";
ALTER TABLE "inspections" ADD CONSTRAINT "inspections_requested_by_id_fkey" FOREIGN KEY ("requested_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
