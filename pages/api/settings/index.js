import dbConnect from "@/lib/db";
import SiteSettings from "@/models/SiteSettings";
import { uploadOnCloudinary, deleteFromCloudinary } from "@/lib/cloudinary";
import { runMiddleware } from "@/lib/middleware";
import { uploadBrochureField } from "@/lib/multer";
import {
  DEFAULT_SITE_SETTINGS,
  mergeSiteSettings,
  toGoogleMapsEmbedUrl,
  isBareCoordsMapsEmbedUrl,
} from "@/lib/defaultSiteSettings";

export const config = {
  api: {
    bodyParser: false,
  },
};

const JSON_ARRAY_FIELDS = ["partnerLogos", "testimonials", "aboutStory", "leadership", "homeStats", "homeSlides", "tickerItems"];
const STRING_FIELDS = [
  "callPhone",
  "whatsappNumber",
  "whatsappMessage",
  "emailPrimary",
  "emailSecondary",
  "address",
  "linkedinUrl",
  "twitterUrl",
  "googleMapsUrl",
  "googleMapsEmbedUrl",
  "pdf1Label",
  "pdf2Label",
  "aboutVisionQuote",
  "aboutVisionAuthor",
];

function parseArrayField(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : undefined;
    } catch {
      return undefined;
    }
  }
  return undefined;
}

async function resolveShortMapsEmbedUrl(embedInput, address) {
  const raw = String(embedInput || "").trim();
  if (!raw) return "";
  if (/^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|g\.page)\//i.test(raw)) {
    try {
      const resolved = await fetch(raw, {
        redirect: "follow",
        signal: AbortSignal.timeout(4000),
      });
      if (resolved?.url && resolved.url !== raw) {
        return toGoogleMapsEmbedUrl(resolved.url, address);
      }
    } catch {
      // Fall back below if short link lookup fails
    }
  }
  return toGoogleMapsEmbedUrl(raw, address);
}

export default async function handler(req, res) {
  const { method } = req;
  const conn = await dbConnect();

  switch (method) {
    case "GET":
      try {
        if (!conn) {
          return res.status(200).json({ success: true, fallback: true, data: DEFAULT_SITE_SETTINGS });
        }
        const doc = await SiteSettings.findOne({ key: "main" }).lean();
        if (!doc) {
          return res.status(200).json({ success: true, data: DEFAULT_SITE_SETTINGS });
        }
        const merged = mergeSiteSettings(doc);
        const preferredMapSource =
          merged.googleMapsEmbedUrl && !isBareCoordsMapsEmbedUrl(merged.googleMapsEmbedUrl)
            ? merged.googleMapsEmbedUrl
            : merged.googleMapsUrl || merged.googleMapsEmbedUrl;
        if (preferredMapSource) {
          merged.googleMapsEmbedUrl = await resolveShortMapsEmbedUrl(preferredMapSource, merged.address);
        }
        return res.status(200).json({ success: true, data: merged });
      } catch (error) {
        console.warn("Failed to load site settings, using defaults:", error.message);
        return res.status(200).json({ success: true, fallback: true, data: DEFAULT_SITE_SETTINGS });
      }

    case "PUT":
    case "POST":
      try {
        const contentType = req.headers["content-type"] || "";
        if (contentType.includes("multipart/form-data")) {
          await runMiddleware(req, res, uploadBrochureField);
        } else {
          const buffers = [];
          for await (const chunk of req) {
            buffers.push(chunk);
          }
          const raw = Buffer.concat(buffers).toString();
          req.body = raw ? JSON.parse(raw) : {};
        }

        const body = req.body || {};
        const updateData = {};

        for (const field of STRING_FIELDS) {
          if (body[field] !== undefined) {
            updateData[field] = String(body[field]).trim();
          }
        }

        if (body.useGlobalPdfLabels !== undefined) {
          updateData.useGlobalPdfLabels =
            body.useGlobalPdfLabels === true || body.useGlobalPdfLabels === "true";
        }

        for (const field of JSON_ARRAY_FIELDS) {
          if (body[field] !== undefined) {
            const parsed = parseArrayField(body[field]);
            if (parsed !== undefined) {
              updateData[field] = parsed;
            }
          }
        }

        const brochureFile = req.files?.brochure?.[0];
        const profileFile = req.files?.profile?.[0];
        const removeBrochure = body.removeBrochure === true || body.removeBrochure === "true";
        const removeProfile = body.removeProfile === true || body.removeProfile === "true";

        if (!conn) {
          return res.status(200).json({
            success: true,
            fallback: true,
            data: mergeSiteSettings(updateData),
          });
        }

        const existing = await SiteSettings.findOne({ key: "main" });

        if (brochureFile) {
          if (existing?.brochureUrl) {
            await deleteFromCloudinary(existing.brochureUrl, "auto");
          }
          const uploadedUrl = await uploadOnCloudinary(brochureFile.path, "site/brochure");
          updateData.brochureUrl = uploadedUrl;
          updateData.brochureName = brochureFile.originalname || "BRM_Power_Brochure.pdf";
        } else if (removeBrochure) {
          if (existing?.brochureUrl) {
            await deleteFromCloudinary(existing.brochureUrl, "auto");
          }
          updateData.brochureUrl = "";
          updateData.brochureName = "";
        }

        if (profileFile) {
          if (existing?.profileUrl) {
            await deleteFromCloudinary(existing.profileUrl, "auto");
          }
          const uploadedProfileUrl = await uploadOnCloudinary(profileFile.path, "site/profile");
          updateData.profileUrl = uploadedProfileUrl;
          updateData.profileName = profileFile.originalname || "BRM_Power_Profile.pdf";
        } else if (removeProfile) {
          if (existing?.profileUrl) {
            await deleteFromCloudinary(existing.profileUrl, "auto");
          }
          updateData.profileUrl = "";
          updateData.profileName = "";
        }

        if (Array.isArray(updateData.homeSlides) && Array.isArray(existing?.homeSlides)) {
          const nextUrls = new Set(updateData.homeSlides.map((s) => s?.url).filter(Boolean));
          for (const prevSlide of existing.homeSlides) {
            if (prevSlide?.url && !nextUrls.has(prevSlide.url)) {
              await deleteFromCloudinary(prevSlide.url, "image");
            }
          }
        }

        if (updateData.googleMapsEmbedUrl) {
          updateData.googleMapsEmbedUrl = await resolveShortMapsEmbedUrl(
            updateData.googleMapsEmbedUrl,
            updateData.address || existing?.address
          );
        }

        const saved = await SiteSettings.findOneAndUpdate(
          { key: "main" },
          { $set: { key: "main", ...updateData } },
          { upsert: true, new: true, runValidators: true }
        ).lean();

        return res.status(200).json({ success: true, data: mergeSiteSettings(saved) });
      } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
      }

    default:
      res.setHeader("Allow", ["GET", "PUT", "POST"]);
      return res.status(405).json({ success: false, error: `Method ${method} Not Allowed` });
  }
}
