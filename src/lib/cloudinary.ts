import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function checkCloudinaryHealth(): Promise<{
  configured: boolean;
  available: boolean;
  latencyMs?: number;
  lastChecked: string;
  error?: string;
}> {
  const start = Date.now();
  const configured = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
  
  if (!configured) {
    return {
      configured: false,
      available: false,
      lastChecked: new Date().toISOString(),
      error: "Cloudinary not configured (missing CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET)",
    };
  }

  try {
    // Ping Cloudinary API with a lightweight request
    await cloudinary.api.ping();
    return {
      configured: true,
      available: true,
      latencyMs: Date.now() - start,
      lastChecked: new Date().toISOString(),
    };
  } catch (error) {
    return {
      configured: true,
      available: false,
      latencyMs: Date.now() - start,
      lastChecked: new Date().toISOString(),
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export function uploadProductImage(file: Buffer, filename: string) {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary is not configured.");
  }
  return new Promise<{ publicId: string; secureUrl: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder: "digital-services/products",
      resource_type: "image",
      filename_override: filename,
      allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
      transformation: [{ width: 1800, height: 1800, crop: "limit" }],
    }, (error, result) => {
      if (error || !result) return reject(error ?? new Error("Cloudinary upload failed."));
      resolve({ publicId: result.public_id, secureUrl: result.secure_url });
    });
    stream.end(file);
  });
}

export function isProductImageUrl(value: string) {
  if (!process.env.CLOUDINARY_CLOUD_NAME) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "res.cloudinary.com" && url.pathname.includes(`/${process.env.CLOUDINARY_CLOUD_NAME}/`);
  } catch { return false; }
}

export async function deleteProductImage(publicId: string) {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary is not configured.");
  }
  const result = await cloudinary.uploader.destroy(publicId, { invalidate: true, resource_type: "image" });
  if (result.result !== "ok" && result.result !== "not found") throw new Error("Cloudinary image deletion failed.");
}

export function uploadDeliveredFile(file: Buffer, filename: string) {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary is not configured.");
  }
  const safeName = filename.replace(/[\\/\x00-\x1f\x7f]/g, "_").slice(0, 160) || "delivery-file";
  return new Promise<{ publicId: string; format: string; bytes: number }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({
      folder: "digital-services/deliveries",
      resource_type: "raw",
      type: "authenticated",
      filename_override: safeName,
      use_filename: false,
      unique_filename: true,
    }, (error, result) => {
      if (error || !result) return reject(error ?? new Error("Cloudinary upload failed."));
      resolve({ publicId: result.public_id, format: result.format || "bin", bytes: result.bytes });
    });
    stream.end(file);
  });
}

export function deliveredFileDownloadUrl(publicId: string, format: string) {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary is not configured.");
  }
  return cloudinary.utils.private_download_url(publicId, format, {
    resource_type: "raw",
    type: "authenticated",
    expires_at: Math.floor(Date.now() / 1000) + 300,
    attachment: true,
  });
}
