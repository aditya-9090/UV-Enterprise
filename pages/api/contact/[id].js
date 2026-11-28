import dbConnect from "@/lib/db";
import Contact from "@/models/Contact";

export default async function handler(req, res) {
  const {
    query: { id },
    method,
  } = req;

  const conn = await dbConnect();

  switch (method) {
    case "PATCH":
    case "PUT":
      try {
        const { status, remarks } = req.body || {};
        const validStatuses = ["new", "quoted", "closed"];
        if (status && !validStatuses.includes(status)) {
          return res.status(400).json({ success: false, error: "Invalid status value" });
        }

        const updateData = {};
        if (status !== undefined) updateData.status = status;
        if (remarks !== undefined) updateData.remarks = remarks;

        if (!conn) {
          return res.status(200).json({ success: true, data: { _id: id, ...updateData } });
        }

        const updatedContact = await Contact.findByIdAndUpdate(
          id,
          updateData,
          { new: true, runValidators: true }
        );

        if (!updatedContact) {
          return res.status(404).json({ success: false, error: "Inquiry not found" });
        }
        return res.status(200).json({ success: true, data: updatedContact });
      } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
      }

    case "DELETE":
      try {
        if (!conn) {
          return res.status(200).json({ success: true, data: { _id: id } });
        }

        const deletedContact = await Contact.findByIdAndDelete(id);
        if (!deletedContact) {
          return res.status(404).json({ success: false, error: "Inquiry not found" });
        }
        return res.status(200).json({ success: true, data: deletedContact });
      } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
      }

    default:
      res.setHeader("Allow", ["PATCH", "PUT", "DELETE"]);
      return res.status(405).json({ success: false, error: `Method ${method} Not Allowed` });
  }
}
