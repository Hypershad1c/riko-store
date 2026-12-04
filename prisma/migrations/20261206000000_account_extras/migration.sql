ALTER TABLE "coupon_redemptions" DROP CONSTRAINT "coupon_redemptions_userId_fkey";
ALTER TABLE "coupon_redemptions" ALTER COLUMN "userId" DROP NOT NULL;
ALTER TABLE "coupon_redemptions" ADD CONSTRAINT "coupon_redemptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "order_messages" DROP CONSTRAINT "order_messages_senderId_fkey";
ALTER TABLE "order_messages" ALTER COLUMN "senderId" DROP NOT NULL;
ALTER TABLE "order_messages" ADD CONSTRAINT "order_messages_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
