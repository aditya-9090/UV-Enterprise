import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import { uploadOnCloudinary } from "@/lib/cloudinary";
import { runMiddleware } from "@/lib/middleware";
import { uploadProductFields } from "@/lib/multer";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const { method } = req;

  const conn = await dbConnect();

  switch (method) {
    case "GET":
      try {
        if (!conn) {
          const fallbackProducts = (await import("@/data/products.json")).default;
          return res.status(200).json({ success: true, data: fallbackProducts });
        }
        const products = await Product.find({}).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, data: products });
      } catch (error) {
        console.warn("DB query failed, using fallback products:", error.message);
        const fallbackProducts = (await import("@/data/products.json")).default;
        return res.status(200).json({ success: true, data: fallbackProducts });
      }

    case "POST":
      try {
        // Run multer diskStorage middleware (saves files to public/temp)
        await runMiddleware(req, res, uploadProductFields);

        const { name, tagline, description, pdf1Name, pdf2Name, showOnHome } = req.body;
        const files = req.files;

        if (!name || !description) {
          return res.status(400).json({
            success: false,
            error: "Please provide a name and description for the product.",
          });
        }

        if (!files || !files.image || !files.image[0]) {
          return res.status(400).json({
            success: false,
            error: "Please upload a product image.",
          });
        }

        if (!files.pdf1 || !files.pdf1[0] || !files.pdf2 || !files.pdf2[0]) {
          return res.status(400).json({
            success: false,
            error: "Please upload both PDF files (Datasheet and Operations/Drawings).",
          });
        }

        // Upload files from local temp path to Cloudinary & auto-unlink local files
        const imageFile = files.image[0];
        const pdf1File = files.pdf1[0];
        const pdf2File = files.pdf2[0];

        const [imageUrl, pdf1Url, pdf2Url] = await Promise.all([
          uploadOnCloudinary(imageFile.path, "products/images"),
          uploadOnCloudinary(pdf1File.path, "products/documents"),
          uploadOnCloudinary(pdf2File.path, "products/documents"),
        ]);

        // Create product document in DB
        const product = await Product.create({
          name,
          tagline: tagline || "",
          description,
          image: imageUrl,
          pdf1: pdf1Url,
          pdf1Name: (pdf1Name && pdf1Name.trim()) || pdf1File.originalname || "Technical Datasheet",
          pdf2: pdf2Url,
          pdf2Name: (pdf2Name && pdf2Name.trim()) || pdf2File.originalname || "Specification Drawing",
          showOnHome: showOnHome === undefined ? true : showOnHome === true || showOnHome === "true",
        });

        return res.status(201).json({ success: true, data: product });
      } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
      }

    default:
      res.setHeader("Allow", ["GET", "POST"]);
      return res.status(405).json({ success: false, error: `Method ${method} Not Allowed` });
  }
}
