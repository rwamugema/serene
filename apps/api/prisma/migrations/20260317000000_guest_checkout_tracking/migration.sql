-- AlterTable: make customerId optional, add guest fields, add trackingToken
ALTER TABLE "FuneralCase" ALTER COLUMN "customerId" DROP NOT NULL;

ALTER TABLE "FuneralCase"
  ADD COLUMN "guestName"     TEXT,
  ADD COLUMN "guestEmail"    TEXT,
  ADD COLUMN "guestPhone"    TEXT,
  ADD COLUMN "trackingToken" TEXT;

-- Backfill existing rows with a unique tracking token
UPDATE "FuneralCase" SET "trackingToken" = gen_random_uuid()::TEXT WHERE "trackingToken" IS NULL;

-- Now make it NOT NULL and add unique constraint
ALTER TABLE "FuneralCase" ALTER COLUMN "trackingToken" SET NOT NULL;
CREATE UNIQUE INDEX "FuneralCase_trackingToken_key" ON "FuneralCase"("trackingToken");
