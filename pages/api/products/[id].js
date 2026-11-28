import dbConnect from "@/lib/db";
import Product from "@/models/Product";
import { uploadOnCloudinary, deleteFromCloudinary } from "@/lib/cloudinary";
import { runMiddleware } from "@/lib/middleware";
import { uploadProductFields } from "@/lib/multer";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  const {
    query: { id },
    method,
  } = req;

  await dbConnect();

  switch (method) {
    case "GET":
      try {
        const product = await Product.findById(id);
        if (!product) {
          return res.status(404).json({ success: false, error: "Product not found" });
        }
        return res.status(200).json({ success: true, data: product });
      } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
      }

    case "PUT":
      try {
        const contentType = req.headers["content-type"] || "";
        if (contentType.includes("multipart/form-data")) {
          // Run multer diskStorage middleware (saves new files to public/temp)
          await runMiddleware(req, res, uploadProductFields);
        } else {
          // Handle direct JSON payload for quick toggle updates
          const buffers = [];
          for await (const chunk of req) {
            buffers.push(chunk);
          }
          const raw = Buffer.concat(buffers).toString();
          req.body = raw ? JSON.parse(raw) : {};
        }

        const product = await Product.findById(id);
        if (!product) {
          return res.status(404).json({ success: false, error: "Product not found" });
        }

        const { name, tagline, description, isActive, showOnHome, pdf1Name, pdf2Name } = req.body || {};
        const files = req.files;

        // Construct update object
        const updateData = {};
        if (name) updateData.name = name;
        if (tagline !== undefined) updateData.tagline = tagline;
        if (description) updateData.description = description;
        if (isActive !== undefined) {
          updateData.isActive = isActive === true || isActive === "true";
        }
        if (showOnHome !== undefined) {
          updateData.showOnHome = showOnHome === true || showOnHome === "true";
        }
        if (pdf1Name !== undefined && String(pdf1Name).trim()) {
          updateData.pdf1Name = String(pdf1Name).trim();
        }
        if (pdf2Name !== undefined && String(pdf2Name).trim()) {
          updateData.pdf2Name = String(pdf2Name).trim();
        }

        // Track file replacement operations
        const fileOperations = [];

        // 1. If new image is uploaded, delete previous image from Cloudinary, then upload new one
        if (files && files.image && files.image[0]) {
          const imageFile = files.image[0];
          fileOperations.push(
            (async () => {
              if (product.image) {
                await deleteFromCloudinary(product.image, "image");
              }
              const newImageUrl = await uploadOnCloudinary(imageFile.path, "products/images");
              updateData.image = newImageUrl;
            })()
          );
        }

        // 2. If new pdf1 is uploaded, delete previous pdf1 from Cloudinary, then upload new one
        if (files && files.pdf1 && files.pdf1[0]) {
          const pdf1File = files.pdf1[0];
          fileOperations.push(
            (async () => {
              if (product.pdf1) {
                await deleteFromCloudinary(product.pdf1, "auto");
              }
              const newPdf1Url = await uploadOnCloudinary(pdf1File.path, "products/documents");
              updateData.pdf1 = newPdf1Url;
              updateData.pdf1Name =
                (pdf1Name && String(pdf1Name).trim()) || pdf1File.originalname || "Technical Datasheet";
            })()
          );
        }

        // 3. If new pdf2 is uploaded, delete previous pdf2 from Cloudinary, then upload new one
        if (files && files.pdf2 && files.pdf2[0]) {
          const pdf2File = files.pdf2[0];
          fileOperations.push(
            (async () => {
              if (product.pdf2) {
                await deleteFromCloudinary(product.pdf2, "auto");
              }
              const newPdf2Url = await uploadOnCloudinary(pdf2File.path, "products/documents");
              updateData.pdf2 = newPdf2Url;
              updateData.pdf2Name =
                (pdf2Name && String(pdf2Name).trim()) || pdf2File.originalname || "Dimensions/Drawings";
            })()
          );
        }

        // Wait for all replacements and uploads to complete
        await Promise.all(fileOperations);

        const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
          new: true,
          runValidators: true,
        });

        return res.status(200).json({ success: true, data: updatedProduct });
      } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
      }

    case "DELETE":
      try {
        const deletedProduct = await Product.findByIdAndDelete(id);
        if (!deletedProduct) {
          return res.status(404).json({ success: false, error: "Product not found" });
        }

        // Clean up all associated assets from Cloudinary so storage remains efficient
        await Promise.allSettled([
          deleteFromCloudinary(deletedProduct.image, "image"),
          deleteFromCloudinary(deletedProduct.pdf1, "auto"),
          deleteFromCloudinary(deletedProduct.pdf2, "auto"),
        ]);

        return res.status(200).json({ success: true, data: deletedProduct });
      } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
      }

    default:
      res.setHeader("Allow", ["GET", "PUT", "DELETE"]);
      return res.status(405).json({ success: false, error: `Method ${method} Not Allowed` });
  }
}
