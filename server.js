const express = require('express');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json({ limit: '10kb' }));

function createTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error('Email service is not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASS.');
  }
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: SMTP_SECURE === 'true',
    auth: { user: SMTP_USER, pass: SMTP_PASS }
  });
}

app.post('/api/send-upi-link', async (req, res) => {
  const { email, upiLink } = req.body || {};
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (typeof upiLink !== 'string' || !upiLink.startsWith('upi://pay?')) {
    return res.status(400).json({ error: 'A valid UPI payment link is required.' });
  }
  try {
    const transporter = createTransporter();
    const from = process.env.MAIL_FROM || process.env.SMTP_USER;
    await transporter.sendMail({
      from,
      to: email,
      subject: 'Your UPI Payment Link',
      text: `Your payment link: ${upiLink}`,
      html: `Your payment link: <a href="${upiLink.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">Open UPI payment</a>`
    });
    return res.json({ success: true });
  } catch (error) {
    console.error('Email delivery failed:', error.message);
    return res.status(503).json({ error: 'Email service is not configured or is temporarily unavailable.' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Local API server listening on port ${PORT}`));
