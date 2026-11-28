import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a name for this product."],
      trim: true,
      maxlength: [100, "Name cannot be more than 100 characters."],
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: [100, "Tagline cannot be more than 100 characters."],
    },
    description: {
      type: String,
      required: [true, "Please provide a description."],
      trim: true,
    },
    image: {
      type: String,
      required: [true, "Please upload a product schematic/image."],
    },
    pdf1: {
      type: String,
      required: [true, "Please upload the first technical document."],
    },
    pdf1Name: {
      type: String,
      default: "Technical Datasheet",
    },
    pdf2: {
      type: String,
      required: [true, "Please upload the second technical document."],
    },
    pdf2Name: {
      type: String,
      default: "Specification Drawing",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    showOnHome: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

if (process.env.NODE_ENV !== "production" && mongoose.models.Product) {
  mongoose.deleteModel("Product");
}

export default mongoose.models.Product || mongoose.model("Product", ProductSchema);
