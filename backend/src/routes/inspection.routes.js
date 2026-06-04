const express = require('express');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const inspectionController = require('../controllers/inspection.controller');
const { inspectionCreateRules, inspectionCompleteRules } = require('../validators/fields');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Inspections
 *   description: Inspection scheduling and management
 */

/**
 * @swagger
 * /api/inspections:
 *   get:
 *     summary: Get all inspections
 *     tags: [Inspections]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, COMPLETED, OVERDUE, CANCELLED]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of inspections
 */
router.get('/', authenticate, inspectionController.getAll);

/**
 * @swagger
 * /api/inspections/{id}:
 *   get:
 *     summary: Get inspection by ID
 *     tags: [Inspections]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Inspection details
 */
router.get('/:id', authenticate, inspectionController.getById);

/**
 * @swagger
 * /api/inspections:
 *   post:
 *     summary: Schedule inspection (Admin) or request inspection (User)
 *     tags: [Inspections]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - extinguisherId
 *               - inspectorId
 *               - scheduledDate
 *               - scheduledTime
 *             properties:
 *               extinguisherId:
 *                 type: string
 *               inspectorId:
 *                 type: string
 *               scheduledDate:
 *                 type: string
 *                 format: date
 *               scheduledTime:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Inspection scheduled
 */
router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'USER'),
  inspectionCreateRules,
  validate,
  inspectionController.create
);

/**
 * @swagger
 * /api/inspections/{id}:
 *   put:
 *     summary: Update inspection
 *     tags: [Inspections]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Inspection updated
 */
router.put('/:id', authenticate, authorize('ADMIN', 'INSPECTOR'), inspectionController.update);

/**
 * @swagger
 * /api/inspections/{id}/complete:
 *   put:
 *     summary: Complete an inspection
 *     tags: [Inspections]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - result
 *             properties:
 *               result:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Inspection completed
 */
router.put(
  '/:id/complete',
  authenticate,
  authorize('ADMIN', 'INSPECTOR'),
  inspectionCompleteRules,
  validate,
  inspectionController.complete
);

/**
 * @swagger
 * /api/inspections/{id}:
 *   delete:
 *     summary: Cancel/Delete inspection
 *     tags: [Inspections]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Inspection cancelled
 */
router.delete('/:id', authenticate, authorize('ADMIN'), inspectionController.delete);

module.exports = router;
