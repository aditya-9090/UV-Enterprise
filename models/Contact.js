import mongoose from "mongoose";

const ContactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a contact person name."],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Please provide an official email."],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    company: {
      type: String,
      required: [true, "Please provide a company name."],
      trim: true,
    },
    message: {
      type: String,
      required: [true, "Please provide message/specification details."],
      trim: true,
    },
    status: {
      type: String,
      enum: ["new", "quoted", "closed"],
      default: "new",
    },
    remarks: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.Contact || mongoose.model("Contact", ContactSchema);
