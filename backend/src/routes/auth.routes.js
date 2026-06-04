const express = require('express');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const authController = require('../controllers/auth.controller');
const {
  registerRules,
  loginRules,
  verifyOtpRules,
  resendOtpRules,
  forgotPasswordRules,
  resetPasswordRules,
} = require('../validators/fields');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: Registration, login, OTP verification, password reset
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user (sends email OTP)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, email, password]
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       201:
 *         description: Registration started; verify OTP via email
 *       400:
 *         description: Validation error or email already registered
 */
router.post('/register', registerRules, validate, authController.register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login with email and password
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Login successful; returns JWT and user
 *       401:
 *         description: Invalid credentials
 *       403:
 *         description: Email not verified (OTP required)
 */
router.post('/login', loginRules, validate, authController.login);

/**
 * @swagger
 * /api/auth/verify-otp:
 *   post:
 *     summary: Verify email with 6-digit OTP after registration
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, code]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               code:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: Email verified; returns JWT
 *       400:
 *         description: Invalid or expired OTP
 */
router.post('/verify-otp', verifyOtpRules, validate, authController.verifyOtp);

/**
 * @swagger
 * /api/auth/resend-otp:
 *   post:
 *     summary: Resend registration OTP to email
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               purpose:
 *                 type: string
 *                 enum: [REGISTER, PASSWORD_RESET]
 *                 default: REGISTER
 *     responses:
 *       200:
 *         description: OTP resent
 *       400:
 *         description: Validation error
 */
router.post('/resend-otp', resendOtpRules, validate, authController.resendOtp);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Logout (client should discard JWT)
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out successfully
 *       401:
 *         description: Missing or invalid token
 */
router.post('/logout', authenticate, authController.logout);

/**
 * @swagger
 * /api/auth/forgot-password:
 *   post:
 *     summary: Request password reset OTP (registered email only)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: 6-digit OTP emailed
 *       404:
 *         description: No account for this email
 *       403:
 *         description: Account deactivated
 */
router.post('/forgot-password', forgotPasswordRules, validate, authController.forgotPassword);

/**
 * @swagger
 * /api/auth/reset-password:
 *   post:
 *     summary: Reset password with email OTP and new password confirmation
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, code, newPassword, confirmPassword]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               code:
 *                 type: string
 *                 example: "123456"
 *               newPassword:
 *                 type: string
 *                 format: password
 *               confirmPassword:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Password reset successful
 *       400:
 *         description: Invalid OTP or passwords do not match
 *       404:
 *         description: Account not found
 */
router.post('/reset-password', resetPasswordRules, validate, authController.resetPassword);

module.exports = router;
