ALTER TABLE "orders" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'USD';
ALTER TABLE "orders" ADD COLUMN "requirements" TEXT;

DROP INDEX "coupon_redemptions_couponId_userId_key";
CREATE INDEX "coupon_redemptions_couponId_userId_idx" ON "coupon_redemptions"("couponId", "userId");

CREATE TABLE "single_coupon_redemptions" (
    "id" TEXT NOT NULL,
    "couponId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "single_coupon_redemptions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "single_coupon_redemptions_orderId_key" ON "single_coupon_redemptions"("orderId");
CREATE UNIQUE INDEX "single_coupon_redemptions_couponId_userId_key" ON "single_coupon_redemptions"("couponId", "userId");

INSERT INTO "single_coupon_redemptions" ("id", "couponId", "userId", "orderId", "createdAt")
SELECT md5(random()::text || clock_timestamp()::text), redemption."couponId", redemption."userId", redemption."orderId", redemption."createdAt"
FROM "coupon_redemptions" AS redemption
INNER JOIN "coupons" AS coupon ON coupon."id" = redemption."couponId"
WHERE coupon."onePerClient" = TRUE;

ALTER TABLE "single_coupon_redemptions" ADD CONSTRAINT "single_coupon_redemptions_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "coupons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "single_coupon_redemptions" ADD CONSTRAINT "single_coupon_redemptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "single_coupon_redemptions" ADD CONSTRAINT "single_coupon_redemptions_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
