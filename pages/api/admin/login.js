export default function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ success: false, error: `Method ${req.method} Not Allowed` });
  }

  const { username, password } = req.body || {};

  const expectedUsername = process.env.ADMIN_USERNAME || "admin";
  const expectedPassword = process.env.ADMIN_PASSWORD || "password";

  if (username === expectedUsername && password === expectedPassword) {
    return res.status(200).json({ success: true });
  }

  return res.status(401).json({
    success: false,
    error: "Invalid username or password. Please verify your credentials.",
  });
}
