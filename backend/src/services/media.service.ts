import { v2 as cloudinary } from "cloudinary";
import type { ClientSession } from "mongoose";
import { env } from "../config/env.js";
import { Amenity } from "../models/Amenity.js";
import { Attraction } from "../models/Attraction.js";
import { MediaUpload } from "../models/MediaUpload.js";
import { RoomType } from "../models/RoomType.js";
import { SiteSettings } from "../models/SiteSettings.js";
import { AppError, BadRequestError } from "../utils/errors.js";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.cloudinary.cloudName &&
      env.cloudinary.apiKey &&
      env.cloudinary.apiSecret
  );
}

function configureCloudinary(): void {
  if (!isCloudinaryConfigured()) {
    throw new AppError(
      503,
      "Cloudinary image upload is not configured on the server. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      "CLOUDINARY_NOT_CONFIGURED"
    );
  }
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

function hasValidImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/avif") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }
  return false;
}

export interface UploadedImageResult {
  publicId: string;
  secureUrl: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
}

export async function uploadImageBuffer(params: {
  buffer: Buffer;
  mimeType: string;
  adminId: string;
}): Promise<UploadedImageResult> {
  if (!ALLOWED_MIME_TYPES.has(params.mimeType)) {
    throw new BadRequestError(
      "Unsupported image format. Please upload JPEG, PNG, WebP, or AVIF."
    );
  }
  if (params.buffer.length === 0 || params.buffer.length > MAX_IMAGE_BYTES) {
    throw new BadRequestError("Image size must be between 1 byte and 5 MB.");
  }
  if (!hasValidImageMagicBytes(params.buffer, params.mimeType)) {
    throw new BadRequestError("File contents do not match a valid image.");
  }

  configureCloudinary();

  const result = await new Promise<{
    public_id: string;
    secure_url: string;
    width?: number;
    height?: number;
    format?: string;
    bytes?: number;
  }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: env.cloudinary.folder,
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
      },
      (err, uploadResult) => {
        if (err || !uploadResult) {
          reject(
            err ||
              new AppError(502, "Cloudinary upload failed.", "UPLOAD_FAILED")
          );
          return;
        }
        resolve(uploadResult);
      }
    );
    stream.end(params.buffer);
  });

  await MediaUpload.create({
    publicId: result.public_id,
    secureUrl: result.secure_url,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
    uploadedByAdminId: params.adminId,
    attached: false,
  });

  return {
    publicId: result.public_id,
    secureUrl: result.secure_url,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  };
}

export async function markMediaAttached(
  publicIds: Array<string | undefined>,
  session?: ClientSession
): Promise<void> {
  const validIds = Array.from(
    new Set(publicIds.filter((id): id is string => Boolean(id && id.trim())))
  );
  if (validIds.length === 0) return;
  await MediaUpload.updateMany(
    { publicId: { $in: validIds } },
    { $set: { attached: true } },
    { session }
  );
}

async function collectAllReferencedPublicIds(): Promise<Set<string>> {
  const [rooms, amenities, attractions, settings] = await Promise.all([
    RoomType.find({}).select("photos breadcrumbImage").lean(),
    Amenity.find({}).select("icon").lean(),
    Attraction.find({}).select("image").lean(),
    SiteSettings.findOne({ key: "primary" }).select("heroSlides gallery").lean(),
  ]);

  const refs = new Set<string>();
  for (const room of rooms) {
    for (const photo of room.photos || []) {
      if (photo.publicId) refs.add(photo.publicId);
    }
    if (room.breadcrumbImage?.publicId) {
      refs.add(room.breadcrumbImage.publicId);
    }
  }
  for (const amenity of amenities) {
    if (amenity.icon?.publicId) refs.add(amenity.icon.publicId);
  }
  for (const attraction of attractions) {
    if (attraction.image?.publicId) refs.add(attraction.image.publicId);
  }
  if (settings) {
    for (const slide of settings.heroSlides || []) {
      if (slide.publicId) refs.add(slide.publicId);
    }
    for (const photo of settings.gallery || []) {
      if (photo.publicId) refs.add(photo.publicId);
    }
  }
  return refs;
}

/**
 * Safely deletes Cloudinary assets only when:
 * 1) A MediaUpload record exists (we never touch legacy/external assets), AND
 * 2) No RoomType, Amenity, or SiteSettings document references the publicId.
 */
export async function safelyDeleteUnreferencedAssets(
  candidatePublicIds: Array<string | undefined>,
  options?: { onlyUnattached?: boolean; adminId?: string }
): Promise<{ deleted: string[] }> {
  const uniqueIds = Array.from(
    new Set(
      candidatePublicIds.filter((id): id is string => Boolean(id && id.trim()))
    )
  );
  if (uniqueIds.length === 0 || !isCloudinaryConfigured()) {
    return { deleted: [] };
  }

  configureCloudinary();
  const referenced = await collectAllReferencedPublicIds();
  const deleted: string[] = [];

  for (const publicId of uniqueIds) {
    if (referenced.has(publicId)) continue;

    const uploadQuery: Record<string, unknown> = { publicId };
    if (options?.onlyUnattached) {
      uploadQuery.attached = false;
    }
    if (options?.adminId) {
      uploadQuery.uploadedByAdminId = options.adminId;
    }

    const uploadRecord = await MediaUpload.findOne(uploadQuery);
    if (!uploadRecord) continue;

    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
      await MediaUpload.deleteOne({ _id: uploadRecord._id });
      deleted.push(publicId);
    } catch (err) {
      console.warn(
        `[media] Failed to delete Cloudinary asset ${publicId}:`,
        err
      );
    }
  }

  return { deleted };
}
