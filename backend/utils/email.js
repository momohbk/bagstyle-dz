const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: `"Iraha Boutique" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });
    return true;
  } catch (error) {
    console.error('Email error:', error);
    return false;
  }
};

const sendOrderConfirmation = async (order, user) => {
  const html = `
    <h1>Order Confirmation</h1>
    <p>Thank you for your order, ${user.name}!</p>
    <h2>Order #${order.orderNumber}</h2>
    <p>Status: ${order.status}</p>
    <p>Total: ${order.total} DZD</p>
    <p>Payment Method: ${order.paymentMethod}</p>
    <h3>Items:</h3>
    <ul>
      ${order.items.map(item => `<li>${item.name} x ${item.quantity} - ${item.price * item.quantity} DZD</li>`).join('')}
    </ul>
    <p>Estimated delivery: ${order.deliveryDays || '3-5'} days</p>
  `;
  return sendEmail({ to: user.email, subject: `Order Confirmation - ${order.orderNumber}`, html });
};

const sendContactEmail = async ({ name, email, subject, message }) => {
  const html = `
    <h2>New Contact Message</h2>
    <p><strong>Name:</strong> ${name}</p>
    <p><strong>Email:</strong> ${email}</p>
    <p><strong>Subject:</strong> ${subject}</p>
    <p><strong>Message:</strong></p>
    <p>${message}</p>
  `;
  return sendEmail({ to: process.env.ADMIN_EMAIL || 'bagstyledz@gmail.com', subject: `Contact Form: ${subject}`, html });
};

module.exports = { sendEmail, sendOrderConfirmation, sendContactEmail };
