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

    // If Cloudinary CDN blocks PDF delivery (401/403), fall back to signed API download URL
    if (!upstream.ok && (upstream.status === 401 || upstream.status === 403)) {
      const publicPath = getPublicIdFromUrl(url);
      if (publicPath) {
        const isRaw = parsed.pathname.includes("/raw/upload/");
        const lastDot = publicPath.lastIndexOf(".");
        const publicId = !isRaw && lastDot !== -1 ? publicPath.substring(0, lastDot) : publicPath;
        const format = !isRaw && lastDot !== -1 ? publicPath.substring(lastDot + 1) : "";

        const signedDownloadUrl = cloudinary.utils.private_download_url(publicId, format, {
          resource_type: isRaw ? "raw" : "image",
          type: "upload",
        });

        upstream = await fetch(signedDownloadUrl);
      }
    }

    if (!upstream.ok) {
      return res.status(upstream.status).json({
        success: false,
        error: `Failed to retrieve document (status ${upstream.status}).`,
      });
    }

    const buffer = Buffer.from(await upstream.arrayBuffer());
    const rawName = typeof name === "string" && name.trim() ? name.trim() : "document.pdf";
    const safeName = rawName.replace(/[^a-zA-Z0-9._ -]/g, "_");
    const finalName = safeName.toLowerCase().endsWith(".pdf") ? safeName : `${safeName}.pdf`;

    res.setHeader("Content-Type", upstream.headers.get("content-type") || "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="${finalName}"`);
    res.setHeader("Cache-Control", "private, max-age=300");
    return res.status(200).send(buffer);
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
}
