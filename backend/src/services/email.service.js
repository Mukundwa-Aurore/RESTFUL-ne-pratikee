const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, '');
  const smtpHost = process.env.SMTP_HOST?.trim();

  if (smtpHost && smtpUser && smtpPass) {
    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: smtpUser, pass: smtpPass },
    });
  } else {
    transporter = nodemailer.createTransport({ jsonTransport: true });
  }

  return transporter;
}

function isSmtpConfigured() {
  const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, '');
  return !!(process.env.SMTP_HOST?.trim() && process.env.SMTP_USER?.trim() && smtpPass);
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function credentialsBlock({ email, temporaryPassword, role }) {
  return `
    <table style="width:100%;border-collapse:collapse;margin:16px 0;">
      <tr><td style="padding:8px;border:1px solid #e5e7eb;"><strong>Email</strong></td><td style="padding:8px;border:1px solid #e5e7eb;">${escapeHtml(email)}</td></tr>
      ${role ? `<tr><td style="padding:8px;border:1px solid #e5e7eb;"><strong>Role</strong></td><td style="padding:8px;border:1px solid #e5e7eb;">${escapeHtml(role)}</td></tr>` : ''}
      <tr><td style="padding:8px;border:1px solid #e5e7eb;"><strong>New Password</strong></td><td style="padding:8px;border:1px solid #e5e7eb;font-family:monospace;letter-spacing:1px;">${escapeHtml(temporaryPassword)}</td></tr>
    </table>
    <p style="background:#f3f4f6;padding:14px;border-radius:6px;font-family:monospace;font-size:16px;letter-spacing:1px;margin:16px 0;">${escapeHtml(temporaryPassword)}</p>
    <p style="color:#6b7280;font-size:12px;">Copy the password exactly as shown (no spaces before or after).</p>
  `;
}

function baseTemplate(title, bodyHtml) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px;">
      <div style="background: #1e3a5f; color: #fff; padding: 16px 20px; border-radius: 8px 8px 0 0;">
        <strong>TZW LTD</strong> — Fire Extinguisher Management
      </div>
      <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
        <h2 style="color: #111827; margin-top: 0;">${title}</h2>
        ${bodyHtml}
      </div>
      <p style="color: #9ca3af; font-size: 12px; text-align: center;">© TZW LTD. All rights reserved.</p>
    </div>
  `;
}

async function sendMail({ to, subject, text, html }) {
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@tzwltd.com';
  const transporterInstance = getTransporter();

  try {
    const info = await transporterInstance.sendMail({ from, to, subject, text, html });

    if (!isSmtpConfigured()) {
      console.log('\n========== EMAIL (dev — SMTP not configured) ==========');
      console.log(`To: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log(text);
      console.log('====================================================\n');
      return { sent: false, devMode: true, info };
    }

    console.log(`[Email sent] ${subject} → ${to} (messageId: ${info.messageId || 'ok'})`);
    return { sent: true, devMode: false, info };
  } catch (error) {
    console.error(`[Email FAILED] ${subject} → ${to}:`, error.message);
    throw new Error(`Failed to send email to ${to}: ${error.message}`);
  }
}

async function sendAccountCreatedEmail({ to, fullName, role, temporaryPassword }) {
  const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/login`;
  const html = baseTemplate('Your Account Has Been Created', `
    <p>Hello <strong>${escapeHtml(fullName)}</strong>,</p>
    <p>Your account has been created successfully on the TZW LTD Fire Extinguisher Management System.</p>
    ${credentialsBlock({ email: to, temporaryPassword, role })}
    <p><a href="${loginUrl}" style="display:inline-block;background:#1e3a5f;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;">Sign In Now</a></p>
    <p style="color:#6b7280;font-size:13px;">Please change your password after your first login.</p>
  `);
  return sendMail({
    to,
    subject: 'Your Account Has Been Created — TZW LTD',
    text: `Hello ${fullName},\n\nYour account has been created.\n\nRole: ${role}\nEmail: ${to}\nTemporary Password: ${temporaryPassword}\n\nSign in: ${loginUrl}\n\nCopy the password exactly (no extra spaces).`,
    html,
  });
}

/** Admin reset password — sends new credentials directly to the user's inbox. */
async function sendAdminPasswordResetEmail({ to, fullName, role, temporaryPassword }) {
  const loginUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/login`;
  const html = baseTemplate('Your Password Has Been Reset', `
    <p>Hello <strong>${escapeHtml(fullName)}</strong>,</p>
    <p>An administrator has reset your password for the <strong>TZW LTD Fire Extinguisher Management System</strong>.</p>
    <p>Use the credentials below to sign in. We recommend changing your password after logging in.</p>
    ${credentialsBlock({ email: to, temporaryPassword, role })}
    <p><a href="${loginUrl}" style="display:inline-block;background:#1e3a5f;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;">Sign In Now</a></p>
    <p style="color:#6b7280;font-size:13px;">If you did not request this change, contact your administrator immediately.</p>
  `);
  return sendMail({
    to,
    subject: 'Your Password Has Been Reset — TZW LTD',
    text: `Hello ${fullName},\n\nYour password has been reset by an administrator.\n\nEmail: ${to}\nRole: ${role}\nNew Password: ${temporaryPassword}\n\nSign in: ${loginUrl}\n\nCopy the password exactly (no extra spaces). Change your password after logging in.`,
    html,
  });
}

async function sendPasswordResetEmail({ to, fullName, resetToken }) {
  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
  const html = baseTemplate('Password Reset Request', `
    <p>Hello <strong>${escapeHtml(fullName)}</strong>,</p>
    <p>Click the button below to reset your password. This link expires in 1 hour.</p>
    <p><a href="${resetUrl}" style="display:inline-block;background:#1e3a5f;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;">Reset Password</a></p>
  `);
  return sendMail({
    to,
    subject: 'Password Reset Request — TZW LTD',
    text: `Hello ${fullName},\n\nReset your password using this link (expires in 1 hour):\n${resetUrl}`,
    html,
  });
}

async function sendOrderStatusEmail({ to, fullName, orderNumber, status, adminRemarks }) {
  const statusLabels = { APPROVED: 'Approved', REJECTED: 'Rejected', DELIVERED: 'Delivered', PENDING: 'Pending' };
  const label = statusLabels[status] || status;
  const html = baseTemplate(`Order ${label}`, `
    <p>Hello <strong>${escapeHtml(fullName)}</strong>,</p>
    <p>Your order <strong>#${orderNumber}</strong> has been <strong>${label}</strong>.</p>
    <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
    ${adminRemarks ? `<p><strong>Remarks:</strong> ${escapeHtml(adminRemarks)}</p>` : ''}
    <p>View details in your notification center or customer dashboard.</p>
  `);
  return sendMail({
    to,
    subject: `Order ${orderNumber} — ${label}`,
    text: `Order #${orderNumber} is ${label}. ${adminRemarks || ''}`,
    html,
  });
}

async function sendOrderSubmittedEmail({ to, fullName, orderNumber, totalAmount }) {
  const html = baseTemplate('Order Submitted', `
    <p>Hello <strong>${escapeHtml(fullName)}</strong>,</p>
    <p>Your order <strong>#${orderNumber}</strong> has been submitted and is awaiting admin approval.</p>
    <p><strong>Total:</strong> $${totalAmount.toFixed(2)}</p>
  `);
  return sendMail({
    to,
    subject: `Order ${orderNumber} Submitted`,
    text: `Order #${orderNumber} submitted. Total: $${totalAmount}`,
    html,
  });
}

async function sendOtpEmail({ to, fullName, code, purpose }) {
  const isReset = purpose === 'PASSWORD_RESET';
  const title = isReset ? 'Password Reset Code' : 'Email Verification Code';
  const action = isReset ? 'reset your password' : 'verify your email';
  const subject = isReset ? 'Your Password Reset Code — TZW LTD' : 'Your Verification Code — TZW LTD';
  const html = baseTemplate(title, `
    <p>Hello <strong>${escapeHtml(fullName)}</strong>,</p>
    <p>Use this 6-digit code to ${action} on the TZW LTD Fire Extinguisher Management System:</p>
    <p style="font-size:28px;font-weight:bold;letter-spacing:6px;text-align:center;padding:16px;background:#f3f4f6;border-radius:8px;">${escapeHtml(code)}</p>
    <p style="color:#6b7280;font-size:13px;">This code expires in 10 minutes. Do not share it with anyone.</p>
    ${isReset ? '<p style="color:#6b7280;font-size:13px;">Enter this code on the reset password page along with your new password.</p>' : ''}
  `);
  return sendMail({
    to,
    subject,
    text: `Hello ${fullName},\n\nYour ${isReset ? 'password reset' : 'verification'} code is: ${code}\n\nIt expires in 10 minutes.`,
    html,
  });
}

async function sendNewOrderAdminEmail({ to, orderNumber, customerName }) {
  const html = baseTemplate('New Order Received', `
    <p>A new order <strong>#${orderNumber}</strong> was placed by <strong>${escapeHtml(customerName)}</strong>.</p>
    <p>Please review and approve or reject in the admin panel.</p>
  `);
  return sendMail({
    to,
    subject: `New Order #${orderNumber}`,
    text: `New order from ${customerName}`,
    html,
  });
}

module.exports = {
  sendAccountCreatedEmail,
  sendAdminPasswordResetEmail,
  sendPasswordResetEmail,
  sendOtpEmail,
  sendOrderStatusEmail,
  sendOrderSubmittedEmail,
  sendNewOrderAdminEmail,
  isSmtpConfigured,
};
