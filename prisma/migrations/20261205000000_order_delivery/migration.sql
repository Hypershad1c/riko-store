CREATE TABLE "delivered_files" (
    "id" TEXT NOT NULL,
    "orderItemId" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "delivered_files_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "delivered_files_publicId_key" ON "delivered_files"("publicId");
CREATE INDEX "delivered_files_orderItemId_createdAt_idx" ON "delivered_files"("orderItemId", "createdAt");
ALTER TABLE "delivered_files" ADD CONSTRAINT "delivered_files_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "order_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;
