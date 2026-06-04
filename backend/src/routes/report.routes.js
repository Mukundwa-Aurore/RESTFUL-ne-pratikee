const express = require('express');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const reportController = require('../controllers/report.controller');
const { reportTypeQueryRules, reportDownloadQueryRules } = require('../validators/fields');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Real-time reporting and analytics
 */

/**
 * @swagger
 * /api/reports/dashboard:
 *   get:
 *     summary: Get dashboard summary
 *     tags: [Reports]
 *     responses:
 *       200:
 *         description: Dashboard data
 */
router.get('/dashboard', authenticate, reportController.getDashboard);

/**
 * @swagger
 * /api/reports/inventory:
 *   get:
 *     summary: Get inventory report
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [daily, monthly, yearly]
 *     responses:
 *       200:
 *         description: Inventory report data
 */
router.get('/inventory', authenticate, reportController.getInventoryReport);

/**
 * @swagger
 * /api/reports/inspections:
 *   get:
 *     summary: Get inspection report
 *     tags: [Reports]
 *     responses:
 *       200:
 *         description: Inspection report data
 */
router.get('/inspections', authenticate, reportController.getInspectionReport);

/**
 * @swagger
 * /api/reports/compliance:
 *   get:
 *     summary: Get compliance report
 *     tags: [Reports]
 *     responses:
 *       200:
 *         description: Compliance report data
 */
router.get('/compliance', authenticate, reportController.getComplianceReport);

/**
 * @swagger
 * /api/reports/maintenance:
 *   get:
 *     summary: Get maintenance report
 *     tags: [Reports]
 *     responses:
 *       200:
 *         description: Maintenance report data
 */
router.get('/maintenance', authenticate, reportController.getMaintenanceReport);

/**
 * @swagger
 * /api/reports/export/pdf:
 *   get:
 *     summary: Export report as PDF
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [inventory, inspections, compliance, maintenance]
 *     responses:
 *       200:
 *         description: PDF file
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 */
/**
 * @swagger
 * /api/reports/export/download:
 *   get:
 *     summary: Export report as base64 JSON (recommended for browser PDF download)
 *     tags: [Reports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [inventory, inspections, compliance, maintenance]
 *       - in: query
 *         name: format
 *         required: true
 *         schema:
 *           type: string
 *           enum: [pdf, csv]
 *     responses:
 *       200:
 *         description: Base64-encoded file with metadata
 */
router.get(
  '/export/download',
  authenticate,
  authorize('ADMIN', 'INSPECTOR', 'USER'),
  reportDownloadQueryRules,
  validate,
  reportController.exportDownload
);

router.get(
  '/export/pdf',
  authenticate,
  authorize('ADMIN', 'INSPECTOR', 'USER'),
  reportTypeQueryRules,
  validate,
  reportController.exportPdf
);

/**
 * @swagger
 * /api/reports/export/csv:
 *   get:
 *     summary: Export report as CSV
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum: [inventory, inspections, compliance, maintenance]
 *     responses:
 *       200:
 *         description: CSV file
 *         content:
 *           text/csv:
 *             schema:
 *               type: string
 */
router.get(
  '/export/csv',
  authenticate,
  authorize('ADMIN', 'INSPECTOR', 'USER'),
  reportTypeQueryRules,
  validate,
  reportController.exportCsv
);

module.exports = router;
