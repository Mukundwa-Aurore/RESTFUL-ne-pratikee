const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/database');
const { logActivity } = require('../services/activityLog.service');
const { notifyAdmins } = require('../services/notification.service');
const { broadcast } = require('../utils/socket');
const { requireValidEmail } = require('../utils/email');
const { validateName, validatePassword } = require('../utils/validation');
const { findUserByEmail } = require('../utils/userLookup');
const { sanitizePasswordInput } = require('../utils/password');
const { createAndSendOtp, verifyOtp } = require('../services/otp.service');

const generateToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  });
};

exports.register = async (req, res, next) => {
  try {
    const firstNameCheck = validateName(req.body.firstName, 'First name');
    const lastNameCheck = validateName(req.body.lastName, 'Last name');
    const passwordCheck = validatePassword(sanitizePasswordInput(req.body.password));
    if (!firstNameCheck.valid) {
      return res.status(400).json({ success: false, error: firstNameCheck.message });
    }
    if (!lastNameCheck.valid) {
      return res.status(400).json({ success: false, error: lastNameCheck.message });
    }
    if (!passwordCheck.valid) {
      return res.status(400).json({ success: false, error: passwordCheck.message });
    }
    const firstName = firstNameCheck.value;
    const lastName = lastNameCheck.value;
    const email = requireValidEmail(req.body.email);
    const password = passwordCheck.value;

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        password: hashedPassword,
        role: 'USER',
        emailVerified: false,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    const otpMeta = await createAndSendOtp(email, 'REGISTER', `${firstName} ${lastName}`);

    res.status(201).json({
      success: true,
      message: 'Registration started. Check your email for the verification code.',
      data: {
        requiresOtp: true,
        email: user.email,
        userId: user.id,
        ...otpMeta,
      },
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, error: error.message });
    }
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const email = requireValidEmail(req.body.email);
    const password = sanitizePasswordInput(req.body.password);

    if (!password) {
      return res.status(400).json({ success: false, error: 'Password is required' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, error: 'Account is deactivated' });
    }

    if (!user.password || !user.password.startsWith('$2')) {
      return res.status(401).json({
        success: false,
        error: 'Account password is invalid. Contact an administrator to reset your password.',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    if (user.role === 'USER' && user.emailVerified === false) {
      return res.status(403).json({
        success: false,
        error: 'Email not verified. Check your inbox for the verification code.',
        requiresOtp: true,
        email: user.email,
      });
    }

    const token = generateToken(user.id, user.role);

    await logActivity({
      userId: user.id,
      action: 'USER_LOGIN',
      entityType: 'User',
      entityId: user.id,
      details: `User logged in: ${user.email}`,
    });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
        },
        token,
      },
    });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, error: error.message });
    }
    next(error);
  }
};

exports.logout = async (req, res, next) => {
  try {
    if (req.user) {
      await logActivity({
        userId: req.user.id,
        action: 'USER_LOGOUT',
        entityType: 'User',
        entityId: req.user.id,
        details: `User logged out: ${req.user.email}`,
      });
    }
    res.json({ success: true, message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const email = requireValidEmail(req.body.email);
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'No account found with this email address.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'This account is deactivated. Contact your administrator.',
      });
    }

    const otpMeta = await createAndSendOtp(
      user.email,
      'PASSWORD_RESET',
      `${user.firstName} ${user.lastName}`
    );

    res.json({
      success: true,
      message: 'A 6-digit reset code has been sent to your email.',
      data: { email: user.email, ...otpMeta },
    });
  } catch (error) {
    next(error);
  }
};

exports.verifyOtp = async (req, res, next) => {
  try {
    const email = requireValidEmail(req.body.email);
    const code = String(req.body.code || '').trim();
    const purpose = req.body.purpose || 'REGISTER';

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, error: 'Account not found' });
    }

    const check = await verifyOtp(email, code, purpose);
    if (!check.valid) {
      return res.status(400).json({ success: false, error: check.error });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
      },
    });

    const token = generateToken(updated.id, updated.role);

    await logActivity({
      userId: updated.id,
      action: 'EMAIL_VERIFIED',
      entityType: 'User',
      entityId: updated.id,
      details: `Email verified: ${updated.email}`,
    });

    await notifyAdmins({
      title: 'New User Registration',
      message: `${updated.firstName} ${updated.lastName} (${updated.email}) has verified their email.`,
      type: 'USER',
    });

    broadcast('realtime:update', { type: 'registration', data: { user: updated } });

    res.json({
      success: true,
      message: 'Email verified successfully',
      data: { user: updated, token },
    });
  } catch (error) {
    next(error);
  }
};

exports.resendOtp = async (req, res, next) => {
  try {
    const email = requireValidEmail(req.body.email);
    const purpose = req.body.purpose || 'REGISTER';
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(404).json({ success: false, error: 'No account found with this email address.' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'This account is deactivated. Contact your administrator.',
      });
    }

    if (purpose === 'REGISTER') {
      if (user.emailVerified) {
        return res.status(400).json({ success: false, error: 'Email is already verified' });
      }
    } else if (purpose !== 'PASSWORD_RESET') {
      return res.status(400).json({ success: false, error: 'Invalid verification purpose' });
    }

    const otpMeta = await createAndSendOtp(email, purpose, `${user.firstName} ${user.lastName}`);

    const message =
      purpose === 'PASSWORD_RESET'
        ? 'Password reset code sent'
        : 'Verification code sent';

    res.json({
      success: true,
      message,
      data: { email, purpose, ...otpMeta },
    });
  } catch (error) {
    next(error);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const email = requireValidEmail(req.body.email);
    const code = String(req.body.code || '').trim();
    const passwordCheck = validatePassword(sanitizePasswordInput(req.body.newPassword), {
      fieldLabel: 'New password',
    });

    if (!passwordCheck.valid) {
      return res.status(400).json({ success: false, error: passwordCheck.message });
    }

    if (req.body.newPassword !== req.body.confirmPassword) {
      return res.status(400).json({ success: false, error: 'Passwords do not match' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, error: 'No account found with this email address.' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'This account is deactivated. Contact your administrator.',
      });
    }

    const check = await verifyOtp(email, code, 'PASSWORD_RESET');
    if (!check.valid) {
      return res.status(400).json({ success: false, error: check.error });
    }

    const hashedPassword = await bcrypt.hash(passwordCheck.value, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });

    await logActivity({
      userId: user.id,
      action: 'PASSWORD_RESET_SELF',
      entityType: 'User',
      entityId: user.id,
      details: `Password reset via email OTP: ${user.email}`,
    });

    res.json({ success: true, message: 'Password reset successful. You can sign in with your new password.' });
  } catch (error) {
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, error: error.message });
    }
    next(error);
  }
};
