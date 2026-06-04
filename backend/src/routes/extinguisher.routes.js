const express = require('express');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const extinguisherController = require('../controllers/extinguisher.controller');
const { extinguisherCreateRules } = require('../validators/fields');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Fire Extinguishers
 *   description: Fire extinguisher management
 */

/**
 * @swagger
 * /api/extinguishers:
 *   get:
 *     summary: Get all fire extinguishers
 *     tags: [Fire Extinguishers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [ACTIVE, EXPIRED, MAINTENANCE, DECOMMISSIONED]
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [WATER, CO2, FOAM, DRY_CHEMICAL]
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
 *         description: List of fire extinguishers
 */
router.get('/', authenticate, extinguisherController.getAll);

/**
 * @swagger
 * /api/extinguishers/{id}:
 *   get:
 *     summary: Get fire extinguisher by ID
 *     tags: [Fire Extinguishers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Fire extinguisher details
 *       404:
 *         description: Not found
 */
router.get('/:id', authenticate, extinguisherController.getById);

/**
 * @swagger
 * /api/extinguishers:
 *   post:
 *     summary: Register new fire extinguisher (Admin only)
 *     security:
 *       - bearerAuth: []
 *     tags: [Fire Extinguishers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - serialNumber
 *               - location
 *               - type
 *               - size
 *               - installationDate
 *               - expiryDate
 *             properties:
 *               serialNumber:
 *                 type: string
 *               location:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [WATER, CO2, FOAM, DRY_CHEMICAL]
 *               size:
 *                 type: string
 *                 enum: [LB_1_5, LB_2_5, LB_5, LB_9, LB_12]
 *               installationDate:
 *                 type: string
 *                 format: date
 *               expiryDate:
 *                 type: string
 *                 format: date
 *               status:
 *                 type: string
 *                 enum: [ACTIVE, EXPIRED, MAINTENANCE, DECOMMISSIONED]
 *               building:
 *                 type: string
 *               floor:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Fire extinguisher registered
 */
router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  extinguisherCreateRules,
  validate,
  extinguisherController.create
);

/**
 * @swagger
 * /api/extinguishers/{id}:
 *   put:
 *     summary: Update fire extinguisher (Admin only)
 *     security:
 *       - bearerAuth: []
 *     tags: [Fire Extinguishers]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Fire extinguisher updated
 */
router.put(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  extinguisherCreateRules,
  validate,
  extinguisherController.update
);

/**
 * @swagger
 * /api/extinguishers/{id}:
 *   delete:
 *     summary: Delete fire extinguisher (Admin only)
 *     tags: [Fire Extinguishers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Fire extinguisher deleted
 */
router.delete('/:id', authenticate, authorize('ADMIN'), extinguisherController.delete);

module.exports = router;
