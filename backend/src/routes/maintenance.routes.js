const express = require('express');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const maintenanceController = require('../controllers/maintenance.controller');
const { maintenanceCreateRules } = require('../validators/fields');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Maintenance
 *   description: Maintenance logging and management
 */

/**
 * @swagger
 * /api/maintenance:
 *   get:
 *     summary: Get all maintenance logs
 *     tags: [Maintenance]
 *     parameters:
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
 *         description: List of maintenance logs
 */
router.get('/', authenticate, maintenanceController.getAll);

/**
 * @swagger
 * /api/maintenance/{id}:
 *   get:
 *     summary: Get maintenance log by ID
 *     tags: [Maintenance]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Maintenance log details
 */
router.get('/:id', authenticate, maintenanceController.getById);

/**
 * @swagger
 * /api/maintenance:
 *   post:
 *     summary: Log maintenance activity (Inspector/Admin)
 *     tags: [Maintenance]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - extinguisherId
 *               - actionTaken
 *               - maintenanceDate
 *             properties:
 *               extinguisherId:
 *                 type: string
 *               actionTaken:
 *                 type: string
 *               maintenanceDate:
 *                 type: string
 *                 format: date
 *               issuesIdentified:
 *                 type: string
 *               notes:
 *                 type: string
 *               recommendations:
 *                 type: string
 *     responses:
 *       201:
 *         description: Maintenance logged
 */
router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'INSPECTOR'),
  maintenanceCreateRules,
  validate,
  maintenanceController.create
);

/**
 * @swagger
 * /api/maintenance/{id}:
 *   put:
 *     summary: Update maintenance log
 *     tags: [Maintenance]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Maintenance log updated
 */
router.put('/:id', authenticate, authorize('ADMIN', 'INSPECTOR'), maintenanceController.update);

/**
 * @swagger
 * /api/maintenance/{id}:
 *   delete:
 *     summary: Delete maintenance log (Admin only)
 *     tags: [Maintenance]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Maintenance log deleted
 */
router.delete('/:id', authenticate, authorize('ADMIN'), maintenanceController.delete);

module.exports = router;
