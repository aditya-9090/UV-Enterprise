import cloudinary, { getPublicIdFromUrl } from "@/lib/cloudinary";

/**
 * Streams a Cloudinary PDF inline using an authenticated private download URL
 * when direct CDN delivery is blocked by account PDF/ZIP ACL restrictions.
 */
export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ success: false, error: `Method ${req.method} Not Allowed` });
  }

  const { url, name } = req.query;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

  if (!url || typeof url !== "string" || !cloudName) {
    return res.status(400).json({ success: false, error: "Missing document URL or Cloudinary configuration." });
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return res.status(400).json({ success: false, error: "Invalid document URL." });
  }

  // Restrict proxy strictly to this app's own Cloudinary cloud assets
  if (parsed.protocol !== "https:" || parsed.hostname !== "res.cloudinary.com" || !parsed.pathname.startsWith(`/${cloudName}/`)) {
    return res.status(403).json({ success: false, error: "Forbidden document host." });
  }

  try {
    let upstream = await fetch(url);

    // If Cloudinary CDN blocks or misses the path (401/403/404), fall back to signed API download URLs
    if (!upstream.ok && [401, 403, 404].includes(upstream.status)) {
      const publicPath = getPublicIdFromUrl(url);
      if (publicPath) {
        const isRawUrl = parsed.pathname.includes("/raw/upload/");
        const lastDot = publicPath.lastIndexOf(".");
        const idWithoutExt = lastDot !== -1 ? publicPath.substring(0, lastDot) : publicPath;
        const ext = lastDot !== -1 ? publicPath.substring(lastDot + 1) : "";

        const attempts = isRawUrl
          ? [
              { publicId: publicPath, format: "", resource_type: "raw" },
              { publicId: idWithoutExt, format: ext, resource_type: "image" },
            ]
          : [
              { publicId: idWithoutExt, format: ext, resource_type: "image" },
              { publicId: publicPath, format: "", resource_type: "raw" },
            ];

        for (const attempt of attempts) {
          const signedDownloadUrl = cloudinary.utils.private_download_url(
            attempt.publicId,
            attempt.format,
            { resource_type: attempt.resource_type, type: "upload" }
          );
          const signedRes = await fetch(signedDownloadUrl);
          if (signedRes.ok) {
            upstream = signedRes;
            break;
          }
        }
      }
    }

    if (!upstream.ok) {
      return res.status(upstream.status).send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Document Unavailable — BRM Power</title></head>
<body style="font-family:system-ui,sans-serif;background:#fafafa;color:#262626;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;">
  <div style="max-width:440px;background:#fff;border:1px solid #e5e5e5;border-radius:16px;padding:28px;text-align:center;box-shadow:0 4px 20px rgba(0,0,0,0.05);">
    <h1 style="font-size:18px;margin:0 0 8px;">Document Not Available</h1>
    <p style="font-size:13px;color:#525252;line-height:1.5;margin:0 0 18px;">
      This file is no longer present in cloud storage (HTTP ${upstream.status}). Please re-upload it from <strong>Admin &rarr; Site Settings</strong>.
    </p>
    <a href="/" style="display:inline-block;padding:10px 20px;border-radius:9999px;background:#ff7010;color:#fff;text-decoration:none;font-size:13px;font-weight:700;">Back to Home</a>
  </div>
</body>
</html>`);
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    const contentType = upstream.headers.get("content-type") || "application/pdf";
    const isPdf = contentType.toLowerCase().includes("pdf");
    const rawName = typeof name === "string" && name.trim() ? name.trim() : (isPdf ? "document.pdf" : "file");
    const safeName = rawName.replace(/[^a-zA-Z0-9._ -]/g, "_");
    const hasExtension = /\.[a-z0-9]{2,5}$/i.test(safeName);
    const finalName = isPdf && !safeName.toLowerCase().endsWith(".pdf") && !hasExtension
      ? `${safeName}.pdf`
      : safeName;

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", `inline; filename="${finalName}"`);
    res.setHeader("Cache-Control", "private, max-age=300");
    return res.status(200).send(buffer);
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
