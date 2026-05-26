const { sendContactEmail } = require('../utils/email');

const submitContact = async (req, res) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  await sendContactEmail({ name, email, subject, message });
  res.json({ message: 'Message sent successfully' });
};

module.exports = { submitContact };
