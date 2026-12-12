import fs from "fs";
import dbConnect from "@/lib/db";
import SiteSettings from "@/models/SiteSettings";
import { uploadOnCloudinary } from "@/lib/cloudinary";
import { runMiddleware } from "@/lib/middleware";
import { uploadHomeSlidesField } from "@/lib/multer";
import { mergeSiteSettings } from "@/lib/defaultSiteSettings";

export const config = {
  api: {
    bodyParser: false,
  },
};

function cleanupTempFiles(files) {
  for (const file of files || []) {
    if (file?.path && fs.existsSync(file.path)) {
      try {
        fs.unlinkSync(file.path);
      } catch {
        // ignore
      }
    }
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: `Method ${req.method} Not Allowed` });
  }

  let files = [];
  try {
    await runMiddleware(req, res, uploadHomeSlidesField);
    files = req.files?.slides || [];

    if (files.length === 0) {
      return res.status(400).json({ success: false, error: "Please select at least one image to upload." });
    }

    const conn = await dbConnect();

    if (!conn) {
      // Fallback: convert small images to data URLs so admin preview/localStorage works offline
      const uploadedSlides = files.map((file) => {
        const buffer = fs.readFileSync(file.path);
        const mime = file.mimetype || "image/jpeg";
        return {
          url: `data:${mime};base64,${buffer.toString("base64")}`,
          caption: "",
        };
      });
      cleanupTempFiles(files);
      return res.status(200).json({
        success: true,
        fallback: true,
        slides: uploadedSlides,
      });
    }

    const uploadedSlides = [];
    for (const file of files) {
      const uploadedUrl = await uploadOnCloudinary(file.path, "site/home-slides");
      if (uploadedUrl) {
        uploadedSlides.push({
          url: uploadedUrl,
          caption: "",
        });
      }
    }

    const existing = await SiteSettings.findOne({ key: "main" }).lean();
    const currentSlides = Array.isArray(existing?.homeSlides) ? existing.homeSlides : [];
    const nextSlides = [...currentSlides, ...uploadedSlides];

    const saved = await SiteSettings.findOneAndUpdate(
      { key: "main" },
      { $set: { key: "main", homeSlides: nextSlides } },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    return res.status(200).json({
      success: true,
      slides: uploadedSlides,
      data: mergeSiteSettings(saved),
    });
  } catch (error) {
    cleanupTempFiles(files);
    return res.status(400).json({ success: false, error: error.message });
  }
}
