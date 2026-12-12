import multer from "multer";
import path from "path";
import fs from "fs";
import os from "os";

// Use writable /tmp on Vercel serverless; keep public/temp locally
const uploadDir = process.env.VERCEL
  ? os.tmpdir()
  : path.join(process.cwd(), "public", "temp");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    // Generate unique filename to prevent collisions
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const sanitizedOriginalName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "_");
    cb(null, `${uniqueSuffix}-${sanitizedOriginalName}`);
  },
});

export const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

export const uploadProductFields = upload.fields([
  { name: "image", maxCount: 1 },
  { name: "pdf1", maxCount: 1 },
  { name: "pdf2", maxCount: 1 },
]);

export const uploadBrochureField = upload.fields([
  { name: "brochure", maxCount: 1 },
  { name: "profile", maxCount: 1 },
]);

export const uploadHomeSlidesField = upload.fields([
  { name: "slides", maxCount: 10 },
]);
