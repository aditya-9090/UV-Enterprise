import nodemailer from "nodemailer";

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT || 587;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const CONTACT_EMAIL_TO = process.env.CONTACT_EMAIL_TO;

// Create transporter
const transporter = nodemailer.createTransport({
  host: SMTP_HOST,
  port: parseInt(SMTP_PORT),
  secure: parseInt(SMTP_PORT) === 465, // true for 465, false for other ports
  auth: {
    user: SMTP_USER,
    pass: SMTP_PASS,
  },
});

export const sendContactEmail = async (contactData) => {
  const { name, email, phone, company, message } = contactData;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e5e5; border-radius: 8px;">
      <h2 style="color: #262626; border-bottom: 2px solid #ff7010; padding-bottom: 10px;">New RFQ/Contact Request logged</h2>
      <p style="color: #404040; font-size: 16px;">Hello Team,</p>
      <p style="color: #404040; font-size: 14px;">You have received a new contact / pricing request submission from the BRM Power website. Details are listed below:</p>
      
      <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
        <tr>
          <td style="padding: 8px 0; font-weight: bold; color: #525252; width: 150px;">Contact Person:</td>
          <td style="padding: 8px 0; color: #262626;">${name}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: bold; color: #525252;">Official Email:</td>
          <td style="padding: 8px 0; color: #262626;"><a href="mailto:${email}" style="color: #e85d04;">${email}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: bold; color: #525252;">Phone / GST:</td>
          <td style="padding: 8px 0; color: #262626;">${phone || "N/A"}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; font-weight: bold; color: #525252;">Company Name:</td>
          <td style="padding: 8px 0; color: #262626;"><strong>${company}</strong></td>
        </tr>
      </table>

      <div style="margin-top: 20px; padding: 15px; background-color: #fff5ed; border-left: 4px solid #88b030; border-radius: 4px;">
        <h4 style="margin-top: 0; color: #262626; margin-bottom: 8px;">Specification Details / Message:</h4>
        <p style="margin: 0; color: #404040; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${message}</p>
      </div>

      <p style="margin-top: 30px; font-size: 12px; color: #737373; text-align: center; border-top: 1px solid #e5e5e5; padding-top: 15px;">
        This email was automatically generated and sent from the BRM Power Web Portal.
      </p>
    </div>
  `;

  const mailOptions = {
    from: `"BRM Power Web Portal" <${SMTP_USER}>`,
    to: CONTACT_EMAIL_TO,
    subject: `New RFQ from ${company} - ${name}`,
    html: htmlContent,
    replyTo: email,
  };

  return transporter.sendMail(mailOptions);
};

export default transporter;
