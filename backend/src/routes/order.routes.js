const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const orderController = require('../controllers/order.controller');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Product catalog and order management
 */

/**
 * @swagger
 * /api/orders/catalog:
 *   get:
 *     summary: Get products available for sale
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Product catalog
 */
router.get('/catalog', authenticate, orderController.getCatalog);

/**
 * @swagger
 * /api/orders/my:
 *   get:
 *     summary: Get current user's orders (USER role)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, APPROVED, REJECTED, DELIVERED]
 *     responses:
 *       200:
 *         description: Paginated orders for logged-in customer
 */
router.get('/my', authenticate, orderController.getMyOrders);

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: List all orders (Admin only)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, APPROVED, REJECTED, DELIVERED]
 *     responses:
 *       200:
 *         description: Paginated orders
 *       403:
 *         description: Admin only
 */
router.get('/', authenticate, authorize('ADMIN'), orderController.getAllOrders);

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Place order from cart (USER only)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Order placed
 *       400:
 *         description: Empty cart or insufficient stock
 *       403:
 *         description: USER role only
 */
router.post('/', authenticate, authorize('USER'), orderController.placeOrder);

/**
 * @swagger
 * /api/orders/{id}/status:
 *   put:
 *     summary: Update order status — approve, reject, deliver (Admin only)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, APPROVED, REJECTED, DELIVERED]
 *     responses:
 *       200:
 *         description: Order status updated
 */
router.put('/:id/status', authenticate, authorize('ADMIN'), orderController.updateOrderStatus);

module.exports = router;
