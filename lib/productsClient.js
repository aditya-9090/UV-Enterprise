import fallbackProducts from "@/data/products.json";

/**
 * Fetches the product catalog from /api/products, falling back to cached
 * localStorage entries or bundled demo data when the database has no items.
 */
export async function fetchProductsWithFallback() {
  try {
    const res = await fetch("/api/products");
    const json = await res.json();

    if (json.success && Array.isArray(json.data) && json.data.length > 0) {
      return json.data;
    }
  } catch (err) {
    console.warn("Could not connect to /api/products, using fallback data:", err);
  }

  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("uv_custom_products");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore json parse error
    }
  }

  return fallbackProducts;
}

/**
 * Routes Cloudinary document URLs through the server-side viewer endpoint
 * so PDFs open inline even when Cloudinary restricts direct PDF CDN delivery.
 */
export function getDocumentViewerUrl(fileUrl, fileName = "") {
  if (!fileUrl || typeof fileUrl !== "string") return "#";
  if (!fileUrl.includes("res.cloudinary.com")) return fileUrl;

  const isImageAsset =
    /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(fileUrl) ||
    /\.(png|jpe?g|webp|gif|svg)$/i.test(String(fileName || ""));
  if (isImageAsset) return fileUrl;

  const params = new URLSearchParams({ url: fileUrl });
  if (fileName) params.set("name", fileName);
  return `/api/documents/view?${params.toString()}`;
}
