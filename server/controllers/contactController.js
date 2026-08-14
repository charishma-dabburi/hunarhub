const { sendEmail, templates } = require('../utils/mailer');

// @desc    Submit the public contact form
// @route   POST /api/contact
// @access  Public
const submitContactForm = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Name, email, and message are required.' });
    }

    const contactAddress = process.env.CONTACT_EMAIL || process.env.SMTP_USER;

    const results = await Promise.all([
      contactAddress
        ? sendEmail({
            to: contactAddress,
            subject: `[Contact Form] ${subject || 'New message'} — from ${name}`,
            html: `<p><strong>From:</strong> ${name} (${email})</p><p><strong>Subject:</strong> ${subject || '(none)'}</p><p>${(message || '').replace(/\n/g, '<br/>')}</p>`
          })
        : Promise.resolve({ sent: false, reason: 'no_contact_address' }),
      sendEmail({
        to: email,
        subject: 'We received your message — HunarHub',
        html: templates.contactFormReceipt(name)
      })
    ]);

    res.json({ message: 'Your message has been sent. We\'ll get back to you soon.', delivered: results[0].sent });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { submitContactForm };
