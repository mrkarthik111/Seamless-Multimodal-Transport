const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Configure your email transport (use your Gmail for testing)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'thilaknikilesh34@gmail.com',
    pass: 'bdwcoazvscrrcnhi' // Use an App Password, not your main password!
  },
  tls: {
    rejectUnauthorized: false
  }
});

app.post('/api/send-upi-link', async (req, res) => {
  const { email, upiLink } = req.body;
  if (!email || !upiLink) {
    return res.status(400).json({ error: 'Missing email or upiLink' });
  }
  try {
    await transporter.sendMail({
      from: 'thilaknikilesh34@gmail.com', // Use your actual Gmail address
      to: email, // Send to the email entered by the user
      subject: 'Your UPI Payment Link',
      text: `Your payment link: ${upiLink}`,
      html: `Your payment link: <a href="${upiLink}">${upiLink}</a>`
    });
    res.json({ success: true });
  } catch (err) {
    console.error('Email error:', err);
    res.status(500).json({ error: 'Failed to send email' });
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`)); 