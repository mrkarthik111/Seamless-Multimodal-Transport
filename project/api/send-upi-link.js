import nodemailer from 'nodemailer';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const { email, upiLink } = req.body || {};
  if (typeof email !== 'string' || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (typeof upiLink !== 'string' || !upiLink.startsWith('upi://pay?')) {
    return res.status(400).json({ error: 'A valid UPI payment link is required.' });
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    return res.status(503).json({ error: 'Email service is not configured. Add SMTP_HOST, SMTP_USER, and SMTP_PASS in Vercel project settings.' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: SMTP_SECURE === 'true',
      auth: { user: SMTP_USER, pass: SMTP_PASS }
    });
    const from = process.env.MAIL_FROM || SMTP_USER;
    const safeLink = upiLink.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    await transporter.sendMail({
      from, to: email, subject: 'Your UPI Payment Link',
      text: `Your payment link: ${upiLink}`,
      html: `Your payment link: <a href="${safeLink}">Open UPI payment</a>`
    });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Email delivery failed:', error.message);
    return res.status(503).json({ error: 'Email delivery is temporarily unavailable.' });
  }
}
