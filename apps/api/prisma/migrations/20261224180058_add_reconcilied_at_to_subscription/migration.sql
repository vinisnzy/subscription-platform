-- AlterTable
ALTER TABLE "subscriptions" ADD COLUMN "last_reconcilied_at" TIMESTAMPTZ(3) DEFAULT CURRENT_TIMESTAMP;
