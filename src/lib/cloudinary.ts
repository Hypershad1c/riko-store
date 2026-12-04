import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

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
