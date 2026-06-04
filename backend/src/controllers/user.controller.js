const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const { generateSecurePassword } = require('../utils/password');
const { sendAccountCreatedEmail, sendAdminPasswordResetEmail } = require('../services/email.service');
const { logActivity } = require('../services/activityLog.service');
const { createNotification } = require('../services/notification.service');
const { broadcast } = require('../utils/socket');
const { requireValidEmail } = require('../utils/email');
const { validateName, validatePhone } = require('../utils/validation');
const { findUserByEmail } = require('../utils/userLookup');

exports.listInspectors = async (req, res, next) => {
  try {
    const inspectors = await prisma.user.findMany({
      where: { role: 'INSPECTOR', isActive: true },
      select: { id: true, firstName: true, lastName: true, email: true },
      orderBy: { firstName: 'asc' },
    });
    res.json({ success: true, data: inspectors });
  } catch (error) {
    next(error);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        phone: true,
        avatar: true,
        themePreference: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, phone, themePreference } = req.body;

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(phone !== undefined && { phone }),
        ...(themePreference && ['LIGHT', 'DARK'].includes(themePreference) && { themePreference }),
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        phone: true,
        themePreference: true,
        updatedAt: true,
      },
    });

    await logActivity({
      userId: req.user.id,
      action: 'PROFILE_UPDATED',
      entityType: 'User',
      entityId: req.user.id,
      details: 'User updated profile information',
    });

    broadcast('realtime:update', { type: 'profile', data: user });

    res.json({ success: true, message: 'Profile updated', data: user });
  } catch (error) {
    next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) {
      return res.status(400).json({ success: false, error: 'Current password is incorrect' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: req.user.id },
      data: { password: hashedPassword },
    });

    await logActivity({
      userId: req.user.id,
      action: 'PASSWORD_CHANGED',
      entityType: 'User',
      entityId: req.user.id,
      details: 'User changed their password',
    });

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    const firstNameCheck = validateName(req.body.firstName, 'First name');
    const lastNameCheck = validateName(req.body.lastName, 'Last name');
    const phoneResult = validatePhone(req.body.phone);
    if (!firstNameCheck.valid) {
      return res.status(400).json({ success: false, error: firstNameCheck.message });
    }
    if (!lastNameCheck.valid) {
      return res.status(400).json({ success: false, error: lastNameCheck.message });
    }
    if (!phoneResult.valid) {
      return res.status(400).json({ success: false, error: phoneResult.message });
    }
    const firstName = firstNameCheck.value;
    const lastName = lastNameCheck.value;
    const { role } = req.body;
    let email;
    try {
      email = requireValidEmail(req.body.email);
    } catch (err) {
      return res.status(400).json({ success: false, error: err.message });
    }
    const phone = phoneResult.value;

    if (!['USER', 'INSPECTOR'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Role must be USER or INSPECTOR' });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'Email already registered' });
    }

    const temporaryPassword = generateSecurePassword(14);
    const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        password: hashedPassword,
        role,
        phone: phone || null,
        emailVerified: true,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        phone: true,
        createdAt: true,
      },
    });

    let emailResult;
    try {
      emailResult = await sendAccountCreatedEmail({
        to: email,
        fullName: `${firstName} ${lastName}`,
        role,
        temporaryPassword,
      });
    } catch (emailError) {
      await prisma.user.delete({ where: { id: user.id } }).catch(() => {});
      return res.status(502).json({
        success: false,
        error: `Account not created — could not send email to ${email}: ${emailError.message}`,
      });
    }

    const actionLabel = role === 'INSPECTOR' ? 'INSPECTOR_ACCOUNT_CREATED' : 'USER_ACCOUNT_CREATED';

    await logActivity({
      userId: req.user.id,
      action: actionLabel,
      entityType: 'User',
      entityId: user.id,
      details: `Admin created ${role} account for ${email}`,
      metadata: { createdUserId: user.id, role },
    });

    await createNotification({
      userId: user.id,
      title: 'Welcome to TZW LTD',
      message: 'Your account has been created. Check your email for login credentials.',
      type: 'ACCOUNT',
    });

    broadcast('realtime:update', { type: 'user_created', data: user });

    res.status(201).json({
      success: true,
      message: emailResult.sent
        ? `${role} account created. Login credentials sent to ${email}.`
        : `${role} account created. Credentials logged to server console (configure SMTP to send email).`,
      data: user,
      emailSent: emailResult.sent,
      emailSentTo: email,
      ...(process.env.NODE_ENV !== 'production' && {
        devCredentials: { email, temporaryPassword },
      }),
    });
  } catch (error) {
    next(error);
  }
};

/** Admin: reset password and email new credentials to the user. */
exports.resetUserPassword = async (req, res, next) => {
  try {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    if (!target) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const temporaryPassword = generateSecurePassword(14);
    const hashedPassword = await bcrypt.hash(temporaryPassword, 12);

    await prisma.user.update({
      where: { id: target.id },
      data: { password: hashedPassword, isActive: true },
    });

    const fullName = `${target.firstName} ${target.lastName}`;
    let emailResult;
    try {
      emailResult = await sendAdminPasswordResetEmail({
        to: target.email,
        fullName,
        role: target.role,
        temporaryPassword,
      });
    } catch (emailError) {
      return res.status(502).json({
        success: false,
        error: `Password was updated but email could not be sent: ${emailError.message}`,
        devCredentials:
          process.env.NODE_ENV !== 'production'
            ? { email: target.email, temporaryPassword }
            : undefined,
      });
    }

    await createNotification({
      userId: target.id,
      title: 'Password Reset',
      message: 'Your password has been reset by an administrator. Check your email for your new login credentials.',
      type: 'ACCOUNT',
      link: '/login',
    });

    await logActivity({
      userId: req.user.id,
      action: 'PASSWORD_RESET_BY_ADMIN',
      entityType: 'User',
      entityId: target.id,
      details: `Admin reset password for ${target.email}; email sent: ${emailResult.sent}`,
    });

    res.json({
      success: true,
      message: emailResult.sent
        ? `New password emailed to ${target.email}`
        : `Password reset. Email logged to server console (configure SMTP). Share credentials with the user manually.`,
      emailSent: emailResult.sent,
      emailSentTo: target.email,
      ...(process.env.NODE_ENV !== 'production' && {
        devCredentials: { email: target.email, temporaryPassword },
      }),
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role } = req.query;
    const skip = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const where = role ? { role } : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          phone: true,
          isActive: true,
          createdAt: true,
        },
        skip,
        take: parseInt(limit, 10),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        total,
        pages: Math.ceil(total / parseInt(limit, 10)),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        phone: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { firstName, lastName, role, isActive, phone } = req.body;

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(role && { role }),
        ...(isActive !== undefined && { isActive }),
        ...(phone !== undefined && { phone }),
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    await logActivity({
      userId: req.user.id,
      action: 'USER_UPDATED',
      entityType: 'User',
      entityId: req.params.id,
      details: `Admin updated user ${user.email}`,
    });

    broadcast('realtime:update', { type: 'user_updated', data: user });

    res.json({ success: true, message: 'User updated', data: user });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const target = await prisma.user.findUnique({ where: { id: req.params.id } });
    await prisma.user.delete({ where: { id: req.params.id } });

    await logActivity({
      userId: req.user.id,
      action: 'USER_DELETED',
      entityType: 'User',
      entityId: req.params.id,
      details: target ? `Admin deleted user ${target.email}` : 'User deleted',
    });

    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};
