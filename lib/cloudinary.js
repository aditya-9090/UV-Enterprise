import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Standard Production Upload Workflow:
 * 1. Takes local temporary file path from disk (public/temp)
 * 2. Uploads to Cloudinary with resource_type: "auto" (supports images & PDFs)
 * 3. Removes (unlinks) local temp file upon success
 * 4. Removes (unlinks) local temp file upon failure to prevent disk buildup
 */
export const uploadOnCloudinary = async (localFilePath, folder = "uv-enterprise") => {
  try {
    if (!localFilePath) return null;

    const response = await cloudinary.uploader.upload(localFilePath, {
      folder,
      resource_type: "auto",
    });

    // File uploaded successfully, remove locally saved temporary file
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }

    return response.secure_url;
  } catch (error) {
    // Remove local file if upload operation failed
    if (localFilePath && fs.existsSync(localFilePath)) {
      try {
        fs.unlinkSync(localFilePath);
      } catch (unlinkErr) {
        console.error("Failed to cleanup temp file:", unlinkErr);
      }
    }
    throw error;
  }
};

/**
 * Extracts Cloudinary relative public path from full secure_url
 * e.g. "https://res.cloudinary.com/.../upload/v12345/products/images/test.jpg" -> "products/images/test.jpg"
 */
export const getPublicIdFromUrl = (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== "string") return null;
  if (!fileUrl.includes("res.cloudinary.com")) return null;

  try {
    const uploadIndex = fileUrl.indexOf("/upload/");
    if (uploadIndex === -1) return null;

    let pathAfterUpload = fileUrl.substring(uploadIndex + 8);
    // Remove version prefix if present (e.g. "v1729600000/")
    pathAfterUpload = pathAfterUpload.replace(/^v\d+\//, "");

    return pathAfterUpload;
  } catch (err) {
    console.error("Error extracting Cloudinary public_id:", err);
    return null;
  }
};

/**
 * Deletes an existing asset from Cloudinary using its URL
 * Efficiently frees up cloud storage on file replacement or product deletion
 */
export const deleteFromCloudinary = async (fileUrl, resourceType = "image") => {
  try {
    const fullPublicPath = getPublicIdFromUrl(fileUrl);
    if (!fullPublicPath) return null;

    // Public ID without extension (standard for images and standard uploads)
    const publicIdWithoutExt =
      fullPublicPath.substring(0, fullPublicPath.lastIndexOf(".")) || fullPublicPath;

    // 1. Attempt deletion as image or specified resource type
    let result = await cloudinary.uploader.destroy(publicIdWithoutExt, {
      resource_type: resourceType === "auto" ? "image" : resourceType,
    });

    // 2. If not found and it could be a raw document (e.g. PDF), try as raw with extension
    if (result && result.result === "not found") {
      result = await cloudinary.uploader.destroy(fullPublicPath, {
        resource_type: "raw",
      });
    }

    return result;
  } catch (error) {
    console.error("Failed to delete file from Cloudinary:", error);
    // Fail silently so file deletion does not break the main API update flow
    return null;
  }
};

// Alias for backwards compatibility
export const uploadToCloudinary = uploadOnCloudinary;

export default cloudinary;
