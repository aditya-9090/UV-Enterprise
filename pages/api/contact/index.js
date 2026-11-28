import dbConnect from "@/lib/db";
import Contact from "@/models/Contact";
import { sendContactEmail } from "@/lib/mailer";
import fallbackInquiries from "@/data/inquiries.json";

export default async function handler(req, res) {
  const { method } = req;

  const conn = await dbConnect();

  switch (method) {
    case "GET":
      try {
        if (!conn) {
          return res.status(200).json({ success: true, data: fallbackInquiries });
        }
        const contacts = await Contact.find({}).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, data: contacts });
      } catch (error) {
        console.warn("DB query failed, using fallback inquiries:", error.message);
        return res.status(200).json({ success: true, data: fallbackInquiries });
      }

    case "POST":
      try {
        const { name, email, phone, company, message } = req.body;

        if (!name || !email || !company || !message) {
          return res.status(400).json({
            success: false,
            error: "Please provide all required fields: name, email, company, message",
          });
        }

        if (!conn) {
          // Graceful fallback if DB is offline
          const demoContact = {
            _id: "inq-" + Date.now(),
            name,
            email,
            phone,
            company,
            message,
            status: "new",
            createdAt: new Date().toISOString(),
          };
          return res.status(201).json({ success: true, data: demoContact });
        }

        const contact = await Contact.create({
          name,
          email,
          phone,
          company,
          message,
        });

        // Trigger email notification using Nodemailer
        try {
          await sendContactEmail({ name, email, phone, company, message });
        } catch (mailError) {
          console.error("Nodemailer SMTP error: ", mailError.message);
        }

        return res.status(201).json({ success: true, data: contact });
      } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
      }

    default:
      res.setHeader("Allow", ["GET", "POST"]);
      return res.status(405).json({ success: false, error: `Method ${method} Not Allowed` });
  }
}
