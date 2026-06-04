const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const activityController = require('../controllers/activity.controller');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Activity Logs
 *   description: System audit trail (Admin only)
 */

/**
 * @swagger
 * /api/activity-logs:
 *   get:
 *     summary: Get activity logs with optional filters (Admin only)
 *     tags: [Activity Logs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Paginated activity logs
 *       403:
 *         description: Admin only
 */
router.get('/', authenticate, authorize('ADMIN'), activityController.getAll);

module.exports = router;
