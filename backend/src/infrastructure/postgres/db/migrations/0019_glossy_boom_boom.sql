ALTER TABLE "user" ADD COLUMN "role" text DEFAULT 'vendedor' NOT NULL;--> statement-breakpoint
-- Accounts created before roles existed had full access; keep them as admins
UPDATE "user" SET "role" = 'admin';