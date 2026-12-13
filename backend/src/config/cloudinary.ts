import { v2 as cloudinary } from "cloudinary";
import { env } from "./env";
import { AppError } from "../utils/AppError";

let isConfigured = false;

const ensureCloudinaryConfigured = (): void => {
  if (
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    throw new AppError(
      "Cloudinary storage is not configured",
      500,
      "CLOUDINARY_NOT_CONFIGURED"
    );
  }

  if (!isConfigured) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    isConfigured = true;
  }
};

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  bytes: number;
  resourceType: string;
}

export const uploadBufferToCloudinary = (
  buffer: Buffer,
  options: {
    folder?: string;
    fileName?: string;
  } = {}
): Promise<CloudinaryUploadResult> => {
  ensureCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder ?? "fpi-nexus/materials",
        resource_type: "auto",
        use_filename: true,
        unique_filename: true,
        filename_override: options.fileName,
      },
      (error, result) => {
        if (error || !result) {
          reject(
            new AppError(
              error?.message ?? "Failed to upload file to Cloudinary",
              502,
              "CLOUDINARY_UPLOAD_FAILED"
            )
          );
          return;
        }

        resolve({
          secureUrl: result.secure_url,
          publicId: result.public_id,
          bytes: result.bytes,
          resourceType: result.resource_type,
        });
      }
    );

    stream.end(buffer);
  });
};

export const deleteFromCloudinary = async (
  publicId: string,
  mimeType?: string
): Promise<void> => {
  ensureCloudinaryConfigured();

  const preferredType: "image" | "raw" =
    mimeType?.startsWith("image/") ? "image" : "raw";
  const fallbackType: "image" | "raw" =
    preferredType === "image" ? "raw" : "image";

  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: preferredType,
  });

  if (result?.result === "not found") {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: fallbackType,
    });
  }
};
